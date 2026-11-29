// Regenerates SPEAKER_SCRIPT.md from the slide data:  node docs/make_script.js
const fs = require("fs"), path = require("path"); global.window = {};
require("../js/data/slides.js");
let out = "# Speaker script\n\nEach **Step** is one press of → or Space.\n";
const clean = t => t.replace(/<[^>]+>/g, "");
window.WD_SLIDES.forEach((s, i) => {
  out += `\n## Slide ${i+1}: ${s.title}\n`;
  s.beats.forEach((b, k) => {
    out += `\n**Step ${k+1}.** ${b.say || ""}\n`;
    [b.add, b.add2].forEach(a => a && (out += `- On screen: ${clean(a)}\n`));
    if (b.ask) out += `- Ask the class: ${b.ask}\n`;
    if (b.quiz) out += `- Quiz: ${b.quiz.q} (answer: ${b.quiz.options[b.quiz.answer]})\n`;
    if (b.quote) out += `- On screen: "${b.quote}"\n`;
  });
});
fs.writeFileSync(path.join(__dirname, "SPEAKER_SCRIPT.md"), out);
