/* Independent layout helpers shared by the card preview and PNG export. */
(function (root, factory) {
    const core = factory();
    if (typeof module === 'object' && module.exports) module.exports = core;
    else root.CardCore = core;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    function wrapLines(measure, text, width) {
        const lines = [];
        for (const paragraph of String(text).split(/\r?\n/)) {
            let line = '';
            for (const word of paragraph.trim().split(/\s+/)) {
                if (!word) continue;
                const candidate = line ? line + ' ' + word : word;
                if (measure(candidate) <= width) { line = candidate; continue; }
                if (line) { lines.push(line); line = ''; }
                for (const char of word) {
                    if (line && measure(line + char) > width) {
                        lines.push(line);
                        line = '';
                    }
                    line += char;
                }
            }
            lines.push(line);
        }
        return lines;
    }
    function fitBlock(measureAt, text, maxWidth, maxHeight, maxSize, minSize = 14, spacing = 1.32) {
        for (let size = maxSize; size >= minSize; size--) {
            const lines = wrapLines(s => measureAt(s, size), text, maxWidth);
            const lineHeight = Math.ceil(size * spacing);
            if (lines.length * lineHeight <= maxHeight)
                return { size, lines, lineHeight, height: lines.length * lineHeight };
        }
        // Compact excessive newlines, then shrink further only for unusually long text.
        const clean = String(text).replace(/\s+/g, ' ').trim();
        for(let size=minSize;size>=1;size--){
            const lines=wrapLines(s=>measureAt(s,size),clean,maxWidth);
            const lineHeight=Math.ceil(size*spacing);
            if(lines.length*lineHeight<=maxHeight)
                return {size,lines,lineHeight,height:lines.length*lineHeight};
        }
        const lines=wrapLines(s=>measureAt(s,1),clean,maxWidth);
        return {size:1,lines,lineHeight:1,height:lines.length};

    }
    return { wrapLines, fitBlock };
});
