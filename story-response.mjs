function cleanOptions(options) {
  if (!Array.isArray(options)) return [];
  return options
    .filter((option) => typeof option === "string" && option.trim())
    .map((option) => option.trim())
    .slice(0, 3);
}

function findJsonCompletion(text) {
  for (let start = text.indexOf("{"); start !== -1; start = text.indexOf("{", start + 1)) {
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let index = start; index < text.length; index += 1) {
      const character = text[index];
      if (inString) {
        if (escaped) escaped = false;
        else if (character === "\\") escaped = true;
        else if (character === "\"") inString = false;
        continue;
      }

      if (character === "\"") inString = true;
      else if (character === "{") depth += 1;
      else if (character === "}") {
        depth -= 1;
        if (depth === 0) {
          try {
            const value = JSON.parse(text.slice(start, index + 1));
            if (value && typeof value.chapter === "string") return value;
          } catch {
            break;
          }
        }
      }
    }
  }
  return null;
}

function readIncompleteJsonChapter(text) {
  const start = text.match(/"chapter"\s*:\s*"/i);
  if (!start) return "";
  const valueStart = start.index + start[0].length;
  let valueEnd = valueStart;
  let escaped = false;

  while (valueEnd < text.length) {
    const character = text[valueEnd];
    if (!escaped && character === "\"") break;
    if (!escaped && character === "\\") escaped = true;
    else escaped = false;
    valueEnd += 1;
  }

  const value = text.slice(valueStart, valueEnd);
  try {
    return JSON.parse(`"${value}"`);
  } catch {
    return value.replace(/\\n/g, "\n").replace(/\\"/g, "\"").replace(/\\\\/g, "\\");
  }
}

function parseLabeledResponse(text) {
  const lines = text.split(/\r?\n/);
  const optionsHeading = /^\s*(?:NEXT IDEAS|CONTINUATION OPTIONS|POSSIBLE NEXT CHAPTERS)\s*:?\s*$/i;
  const optionsLine = lines.findIndex((line) => optionsHeading.test(line));
  const chapterLines = optionsLine === -1 ? lines : lines.slice(0, optionsLine);
  const optionsLines = optionsLine === -1 ? [] : lines.slice(optionsLine + 1);
  const chapter = chapterLines.join("\n")
    .replace(/^\s*(?:CHAPTER(?:\s+\d+)?|STORY)\s*:?\s*/i, "")
    .trim();
  const options = optionsLines
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 3);

  return {
    chapter: optionsLine === -1 ? "" : chapter,
    continuation_options: options,
  };
}

export function readGeneratedText(output, prompt = "") {
  const generated = Array.isArray(output)
    ? output?.[0]?.generated_text
    : output?.generated_text;
  let text;
  if (typeof generated === "string") {
    text = generated;
  } else if (Array.isArray(generated)) {
    const assistantMessage = generated.filter((message) => message.role === "assistant").at(-1);
    text = assistantMessage?.content;
  } else if (generated && typeof generated === "object") {
    text = typeof generated.content === "string" ? generated.content : null;
  }

  if (typeof text !== "string") {
    throw new Error("The on-device model returned an unreadable response. Please try again.");
  }

  const trimmedText = text.trim();
  const trimmedPrompt = prompt.trim();
  return trimmedPrompt && trimmedText.startsWith(trimmedPrompt)
    ? trimmedText.slice(trimmedPrompt.length).trim()
    : trimmedText;
}

export function parseStoryResponse(text) {
  const normalized = text.replace(/<\|[^|]*\|>/g, "").trim();
  const completion = findJsonCompletion(normalized);

  if (completion) {
    const chapter = completion.chapter.trim();
    if (chapter) {
      return {
        chapter,
        continuation_options: cleanOptions(completion.continuation_options),
      };
    }
  }

  const labeled = parseLabeledResponse(normalized);
  const chapter = labeled.chapter || readIncompleteJsonChapter(normalized) || normalized;
  const cleanedChapter = chapter
    .replace(/^\s*(?:CHAPTER(?:\s+\d+)?|STORY)\s*:?\s*/i, "")
    .trim();

  if (!cleanedChapter) {
    throw new Error("The on-device model didn't return a chapter. Please try again.");
  }

  return {
    chapter: cleanedChapter,
    continuation_options: labeled.chapter ? labeled.continuation_options : [],
  };
}

export function createFallbackStoryResponse(settings, chapterNumber, previousStory = "", direction = "") {
  const idea = typeof settings?.idea === "string" ? settings.idea.trim() : "";
  const details = typeof settings?.details === "string" ? settings.details.trim() : "";
  const genre = settings?.genre || "Adventure";
  const tone = String(settings?.tone || "Wonder-filled").toLowerCase();
  const seed = idea || "A surprising discovery changes an ordinary day";
  const requestedDirection = direction.trim();

  let opening;
  if (chapterNumber > 1) {
    opening = requestedDirection
      ? `The next turn began with ${requestedDirection.replace(/[.!?]+$/, "")}.`
      : `The story was not finished; it had simply stopped to take a breath.`;
  } else {
    opening = `${seed.replace(/[.!?]+$/, "")}.`;
  }

  const detailLine = details
    ? ` ${details.replace(/[.!?]+$/, "")} mattered more as the moment unfolded.`
    : "";
  const continuation = chapterNumber > 1
    ? "With the choice made, the way ahead was no less uncertain, but it was finally theirs."
    : "At last, the first step became a clear decision: move forward and discover what waited beyond the familiar edge.";

  const chapter = [
    opening,
    `The ${genre.toLowerCase()} of the moment carried a ${tone} tension.`
      + ` What had seemed distant or impossible drew close, one quiet sign at a time.${detailLine}`,
    `A choice appeared at the crossing: wait for certainty, or trust the small instinct that had brought them this far. `
      + `They listened once more—to the wind, to the silence around them, and to the possibility hidden inside the unknown.`,
    `${continuation}`,
  ].join("\n\n");

  return {
    chapter,
    continuation_options: [
      "Follow the mysterious clue",
      "Ask an unexpected ally for help",
      "Return with what was discovered",
    ],
  };
}
