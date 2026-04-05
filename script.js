// script.js
function getSelectionRange() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    return selection.getRangeAt(0);
}

function wrapRangeWithElement(range, element) {
    const contents = range.extractContents();
    element.appendChild(contents);
    range.insertNode(element);
    return element;
}

function format(cmd, val = null) {
    const range = getSelectionRange();
    if (!range || range.collapsed) return;

    switch (cmd) {
        case "bold":
            wrapRangeWithElement(range, document.createElement("strong"));
            break;
        case "italic":
            wrapRangeWithElement(range, document.createElement("em"));
            break;
        case "underline":
            wrapRangeWithElement(range, document.createElement("span")).style.textDecoration = "underline";
            break;
        case "strikeThrough":
            wrapRangeWithElement(range, document.createElement("span")).style.textDecoration = "line-through";
            break;
        case "foreColor":
            setTextColor(val);
            break;
        case "hiliteColor":
            setBgColor(val);
            break;
        case "formatBlock":
            const element = document.createElement(val);
            wrapRangeWithElement(range, element);
            break;
        default:
            console.warn("Unsupported format command:", cmd);
            break;
    }
}

function applyInlineStyle(styleName, value) {
    const range = getSelectionRange();
    if (!range || range.collapsed) return;

    const span = document.createElement("span");
    span.style[styleName] = value;
    wrapRangeWithElement(range, span);
}

function insertBlock(type) {
    let div = document.createElement('div');
    div.className = 'block ' + type;
    div.contentEditable = true;
    div.innerText = type.toUpperCase();
    document.getElementById('editor').appendChild(div);
}


function insertIcon(icon) {
    let span = document.createElement('span');
    span.textContent = icon;
    editor.appendChild(span);
}


// ----------------------
const editor = document.getElementById("editor");

/* トグル左 */
function toggleLeftPanel(id) {
    const panel = document.getElementById(id);
    const tabArea = document.querySelector(".tabArea.left");

    const isOpen = panel.classList.contains("open");

    panel.classList.toggle("open");
    tabArea.classList.toggle("open");

    if (isOpen) {
        editor.classList.remove("shift-left");
    } else {
        editor.classList.add("shift-left");
    }
}

/* 右 */
function toggleRightPanel(id) {
    const panels = document.querySelectorAll(".panel:not(.leftPanel)");
    const tabArea = document.querySelector(".tabArea.right");

    let isOpening = !document.getElementById(id).classList.contains("open");

    panels.forEach(p => p.classList.remove("open"));

    if (isOpening) {
        document.getElementById(id).classList.add("open");
        tabArea.classList.add("open");
        editor.classList.add("shift-right");
    } else {
        tabArea.classList.remove("open");
        editor.classList.remove("shift-right");
    }
}
// ----------------------

function addNPC() {
    let name = prompt('名前');
    let div = document.createElement('div');
    div.textContent = name;
    npcList.appendChild(div);
}

function exportText() {
    let data = editor.innerHTML;
    let blob = new Blob([data], {
        type: 'text/html'
    });
    let a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'data.html';
    a.click();
}

function importText() {
    let input = document.createElement('input');
    input.type = 'file';
    input.onchange = e => {
        let file = e.target.files[0];
        let reader = new FileReader();
        reader.onload = () => editor.innerHTML = reader.result;
        reader.readAsText(file);
    };
    input.click();
}

function exportHTML() {
    const clone = document.body.cloneNode(true);

    // menu削除
    const menu = clone.querySelector("#menu");
    if (menu) menu.remove();

    // 外部script削除
    clone.querySelectorAll("script[src]").forEach(s => s.remove());

    // CSS取得
    const css = document.querySelector("style")?.innerHTML || "";

    // JS全部取得
    const scripts = document.querySelectorAll("script:not([src])");
    let js = "";
    scripts.forEach(s => {
        js += s.innerHTML + "\n";
    });

    const html = `
<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<title>Export</title>

<style>
${css}
</style>

</head>
<body>

${clone.innerHTML}

<script>
${js}
</script>

</body>
</html>
    `;

    downloadHTML(html);
}

function downloadHTML(content) {
    const blob = new Blob([content], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "export.html";
    a.click();
}

function insertSecret(type) {
    const labels = {
        1: "HO1",
        2: "HO2",
        3: "HO3",
        4: "HO4"
    };
    
    const colors = {
        1: "#ffe5e5",
        2: "#fffbe9",
        3: "#e7f3ff",
        4: "#e6ffe6"
    };

    const labelText = labels[type] || "HO";
    const bgColor = colors[type] || "#fff";
    
    createLabeledBlock(labelText, "secret secret-" + type, bgColor, false);
}


function createLabeledBlock(labelText, className, bgColor = null, editable = true) {
    const container = getCurrentContainer(); // ★ここ追加

    const wrapper = document.createElement("div");
    wrapper.className = "block-wrapper " + className;

    if (bgColor) {
        wrapper.style.backgroundColor = bgColor;
    }

    const label = document.createElement("div");
    label.className = "block-label";
    label.textContent = labelText;

    const content = document.createElement("div");
    content.className = "block-content";
    content.contentEditable = "true";

    wrapper.appendChild(label);
    wrapper.appendChild(content);

    container.appendChild(wrapper); // ★ここ変更

    if (editable) {
        openLabelModal(label);
    }
}

function insertKP() {
    createLabeledBlock("KPメモ", "kp", null, false);
}

function insertPL() {
    createLabeledBlock("PLさんへ", "pl", null, false);
}

function insertJudge() {
    const container = getCurrentContainer();

    const judgeWrapper = document.createElement("div");
    judgeWrapper.className = "judge-wrapper";

    // 成功
    const success = createLabeledBlockElement("成功", "success");

    // 失敗
    const fail = createLabeledBlockElement("失敗", "fail");

    judgeWrapper.appendChild(success);
    judgeWrapper.appendChild(fail);

    container.appendChild(judgeWrapper);
}

function insertInfo() {
    createLabeledBlock("情報", "info");
}



function createJudgeBlock(labelText, className) {
    const box = document.createElement("div");
    box.style.flex = "1";

    const wrapper = document.createElement("div");
    wrapper.className = "block-wrapper";

    const label = document.createElement("div");
    label.className = "block-label";
    label.innerText = labelText;

    const content = document.createElement("div");
    content.className = "block-content " + className;
    content.contentEditable = true;

    wrapper.appendChild(label);
    wrapper.appendChild(content);
    box.appendChild(wrapper);

    return box;
}


// ----------------------
// 文字サイズ
function setFontSize(size) {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);

    const span = document.createElement("span");
    span.className = "fs-" + size;

    const content = range.extractContents();

    // 既存のfsクラス削除（←ここが改良ポイント）
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_ELEMENT, null);

    while (walker.nextNode()) {
        const el = walker.currentNode;
        el.classList.forEach(cls => {
            if (cls.startsWith("fs-")) {
                el.classList.remove(cls);
            }
        });
    }

    span.appendChild(content);
    range.insertNode(span);
}

function getFontSizeFromNode(node) {
    while (node && node !== document) {
        if (node.classList) {
            for (let cls of node.classList) {
                if (cls.startsWith("fs-")) {
                    return cls.replace("fs-", "");
                }
            }
        }
        node = node.parentNode;
    }
    return null;
}

document.addEventListener("selectionchange", () => {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    let node = selection.anchorNode;
    if (node.nodeType === 3) {
        node = node.parentNode;
    }

    const size = getFontSizeFromNode(node);

    const select = document.getElementById("fontSizeSelect");

    if (size) {
        select.value = size;
    } else {
        select.value = "16"; // デフォルト
    }
});
// ----------------------
// 見出し関連

function updateOutline() {
    const editor = document.getElementById("editor");
    const outline = document.getElementById("outline");
    const level = document.getElementById("headingLevel").value;

    outline.innerHTML = "";

    const headings = editor.querySelectorAll("h1, h2, h3, h4, h5, h6");
    let currentList = outline;
    let stack = [{
        level: 0,
        ul: outline
    }];

    headings.forEach((h, index) => {
        const headingLevel = parseInt(h.tagName[1]);
        const selectedLevel = parseInt(level[1]);

        if (headingLevel > selectedLevel) return;

        // id付与
        if (!h.id) {
            h.id = "heading-" + index;
        }

        // 親リストを調整
        while (stack.length > 1 && stack[stack.length - 1].level >= headingLevel) {
            stack.pop();
        }

        // 必要に応じて中間の `<ul>` を挿入
        while (stack[stack.length - 1].level < headingLevel - 1) {
            const dummyLi = document.createElement("li");
            const dummyUl = document.createElement("ul");
            dummyLi.appendChild(dummyUl);
            stack[stack.length - 1].ul.appendChild(dummyLi);
            stack.push({
                level: stack[stack.length - 1].level + 1,
                ul: dummyUl
            });
        }

        // 新しいレベルで `<ul>` が必要な場合は作成
        if (stack[stack.length - 1].level < headingLevel) {
            const newUl = document.createElement("ul");
            const parentLi = stack[stack.length - 1].ul.lastElementChild;
            if (parentLi) {
                parentLi.appendChild(newUl);
            } else {
                const tempLi = document.createElement("li");
                tempLi.appendChild(newUl);
                stack[stack.length - 1].ul.appendChild(tempLi);
            }
            stack.push({
                level: headingLevel,
                ul: newUl
            });
        }

        const li = document.createElement("li");
        const toggle = document.createElement("span");
        toggle.textContent = "▼ ";
        toggle.className = "outline-toggle";
        toggle.style.cursor = "pointer";
        toggle.onclick = (e) => {
            e.stopPropagation();
            const nextUl = li.querySelector("ul");
            if (nextUl) {
                nextUl.style.display = nextUl.style.display === "none" ? "block" : "none";
                toggle.textContent = nextUl.style.display === "none" ? "▶ " : "▼ ";
            }
        };

        const textSpan = document.createElement("span");
        textSpan.textContent = h.innerText || "無題";
        textSpan.style.cursor = "pointer";
        textSpan.onclick = () => {
            document.getElementById(h.id).scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        };

        li.appendChild(toggle);
        li.appendChild(textSpan);

        stack[stack.length - 1].ul.appendChild(li);
    });
}


// 入力時に更新
document.getElementById("editor").addEventListener("input", updateOutline);

// 見出しレベル変更時
document.getElementById("headingLevel").addEventListener("change", updateOutline);

function highlightCurrentHeading() {
    const headings = document.querySelectorAll("#editor h1, h2, h3, h4, h5, h6");
    let current = null;

    headings.forEach(h => {
        const rect = h.getBoundingClientRect();
        if (rect.top < 200) current = h;
    });

    document.querySelectorAll("#outline li").forEach(li => {
        li.classList.remove("active");
    });

    if (current) {
        const active = [...document.querySelectorAll("#outline li")]
            .find(li => li.textContent === current.innerText);

        if (active) active.classList.add("active");
    }
}

document.getElementById("editor").addEventListener("scroll", highlightCurrentHeading);
// ----------------------

// 文字色、背景色
// カラーピッカー開く
function openColorPicker(id) {
    document.getElementById(id).click();
}

// 文字色
function setTextColor(color) {
    document.execCommand("foreColor", false, color);
    document.getElementById("textColorDisplay").style.background = color;
}

// 背景色
function setBgColor(color) {
    document.execCommand("hiliteColor", false, color);
    document.getElementById("bgColorDisplay").style.background = color;
}

let currentTextColor = "#000000";
let recentColors = [];
let currentBgColor = "#ffffff";
let recentBgColors = [];

const colorPresets = [
    "#000000", "#333333", "#666666", "#999999", "#CCCCCC", "#FFFFFF", "#FF0000", "#FF4500",
    "#FF8C00", "#FFD700", "#FFFF00", "#ADFF2F", "#32CD32", "#00FA9A", "#00CED1", "#00BFFF",
    "#1E90FF", "#8A2BE2", "#FF69B4", "#FF1493", "#C71585", "#8B4513", "#A52A2A", "#D2691E",
    "#BC8F8F", "#F4A460", "#DAA520", "#B8860B", "#7FFF00", "#7CFC00", "#40E0D0", "#48D1CC",
    "#2E8B57", "#556B2F", "#6B8E23", "#808000", "#CD5C5C", "#DC143C", "#B22222", "#800000"
];

function renderTextColorMenu() {
    const presetContainer = document.getElementById("presetTextColors");
    if (!presetContainer) return;

    presetContainer.innerHTML = "";
    colorPresets.forEach(color => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "color-swatch";
        button.style.background = color;
        button.title = color;
        button.onclick = () => setTextColor(color);
        presetContainer.appendChild(button);
    });

    renderRecentColors();
}

function renderBgColorMenu() {
    const presetContainer = document.getElementById("presetBgColors");
    if (!presetContainer) return;

    presetContainer.innerHTML = "";
    colorPresets.forEach(color => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "color-swatch";
        button.style.background = color;
        button.title = color;
        button.onclick = () => setBgColor(color);
        presetContainer.appendChild(button);
    });

    renderRecentBgColors();
}

function renderRecentColors() {
    const palette = document.getElementById("recentTextColors");
    if (!palette) return;

    palette.innerHTML = "";
    recentColors.forEach(color => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "color-swatch";
        button.style.background = color;
        button.title = color;
        button.onclick = () => setTextColor(color);
        palette.appendChild(button);
    });
}

function renderRecentBgColors() {
    const palette = document.getElementById("recentBgColors");
    if (!palette) return;

    palette.innerHTML = "";
    recentBgColors.forEach(color => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "color-swatch";
        button.style.background = color;
        button.title = color;
        button.onclick = () => setBgColor(color);
        palette.appendChild(button);
    });
}

function applyTextColor() {
    setTextColor(currentTextColor);
}

function applyBgColor() {
    setBgColor(currentBgColor);
}

function toggleTextColorMenu(event) {
    event.stopPropagation();
    closeBgColorMenu();
    const menu = document.getElementById("textColorMenu");
    if (!menu) return;
    menu.classList.toggle("hidden");
}

function toggleBgColorMenu(event) {
    event.stopPropagation();
    closeTextColorMenu();
    const menu = document.getElementById("bgColorMenu");
    if (!menu) return;
    menu.classList.toggle("hidden");
}

function closeTextColorMenu() {
    const menu = document.getElementById("textColorMenu");
    if (!menu) return;
    menu.classList.add("hidden");
}

function closeBgColorMenu() {
    const menu = document.getElementById("bgColorMenu");
    if (!menu) return;
    menu.classList.add("hidden");
}

function closeAllColorMenus() {
    closeTextColorMenu();
    closeBgColorMenu();
}

function openTextColorPicker() {
    closeAllColorMenus();
    document.getElementById("textColorPicker").click();
}

function openBgColorPicker() {
    closeAllColorMenus();
    document.getElementById("bgColorPicker").click();
}

function setTextColor(color) {
    currentTextColor = color;
    applyInlineStyle("color", color);
    document.getElementById("textColorDisplay").style.background = color;

    if (!recentColors.includes(color)) {
        recentColors.unshift(color);
        recentColors = recentColors.slice(0, 8);
    }
    renderRecentColors();
    closeTextColorMenu();
}

function setBgColor(color) {
    currentBgColor = color;
    applyInlineStyle("backgroundColor", color);
    document.getElementById("bgColorDisplay").style.background = color;

    if (!recentBgColors.includes(color)) {
        recentBgColors.unshift(color);
        recentBgColors = recentBgColors.slice(0, 8);
    }
    renderRecentBgColors();
    closeBgColorMenu();
}

document.addEventListener("click", event => {
    const textMenu = document.getElementById("textColorMenu");
    const bgMenu = document.getElementById("bgColorMenu");
    if (!textMenu || !bgMenu) return;
    if (!textMenu.contains(event.target) && !bgMenu.contains(event.target) && !event.target.closest(".color-btn")) {
        closeAllColorMenus();
    }
});

document.addEventListener("DOMContentLoaded", () => {
    renderTextColorMenu();
    renderBgColorMenu();
});

function insertHeading(tag) {
    if (!tag) return; // 「見出しを選択」を選んだ場合は何もしない

    const h = document.createElement(tag);
    h.textContent = ""; // 何も表示しない
    h.style.minHeight = "1.2em"; // 高さを確保（見やすくするため）
    document.getElementById("editor").appendChild(h);

    // セレクトボックスをリセット
    document.querySelector(".select_box_heading").value = "";

    // カーソルを見出しの中に移動
    const range = document.createRange();
    const selection = window.getSelection();
    range.selectNodeContents(h);
    range.collapse(true); // カーソルを最後に移動
    selection.removeAllRanges();
    selection.addRange(range);
    h.focus();
}

function insertSplitColumns() {
    const select = document.getElementById("splitCountSelect");
    const count = Number(select?.value) || 3;

    const row = document.createElement("div");
    row.className = "split-row";

    const labels = []; // ★追加（ここ重要）

    for (let i = 1; i <= count; i++) {
        const wrapper = document.createElement("div");
        wrapper.className = "block-wrapper split-column-block";

        const label = document.createElement("div");
        label.className = "block-label";
        label.textContent = `分割${i}`;

        labels.push(label); // ★ラベルを配列に保存

        const content = document.createElement("div");
        content.className = "block-content";
        content.contentEditable = "true";
        content.innerHTML = "<br>";

        wrapper.appendChild(label);
        wrapper.appendChild(content);
        row.appendChild(wrapper);
    }

    const container = getCurrentContainer();
    container.appendChild(row);

    row.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

    // ★ここが一番大事
    openMultiLabelModal(labels);
}

function insertSplitDivhor() {
    insertSplitRows();
}

function editLabel(labelElement) {
    const currentText = labelElement.textContent;
    const input = document.createElement("input");
    input.type = "text";
    input.value = currentText;
    input.className = labelElement.className; // クラスをコピー
    input.style.width = "auto";
    input.style.minWidth = "50px";
    input.style.maxWidth = "200px";
    input.onkeydown = (e) => {
        if (e.key === "Enter") {
            updateLabel();
        }
    };
    input.onblur = updateLabel;

    function updateLabel() {
        const newText = input.value.trim() || currentText;
        labelElement.textContent = newText;
        input.parentNode.replaceChild(labelElement, input);
    }

    labelElement.parentNode.replaceChild(input, labelElement);
    input.focus();
    input.select();
}

// モーダル ----------------------
let currentLabelTarget = null;
let currentDefaultText = "";
let currentLabels = [];

// モーダルを開く
function openMultiLabelModal(labels) {
    currentLabels = labels;

    const container = document.getElementById("modalInputs");
    container.innerHTML = "";

    labels.forEach((label, index) => {
        const input = document.createElement("input");
        input.type = "text";
        input.value = label.textContent;
        input.placeholder = `ラベル${index + 1}`;
        input.dataset.index = index;

        container.appendChild(input);
    });

    document.getElementById("labelModal").classList.remove("hidden");

    // 最初のinputにフォーカス
    container.querySelector("input")?.focus();
}

// ラベル入力OK
function confirmLabels() {
    const inputs = document.querySelectorAll("#modalInputs input");

    inputs.forEach((input, i) => {
        const text = input.value.trim() || `分割${i + 1}`;
        currentLabels[i].textContent = text;
    });

    closeModal();
}

// モーダルを閉じる
function closeModal() {
    document.getElementById("labelModal").classList.add("hidden");
    currentLabelTarget = null;
}

// EnterでOK
document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== "Backspace" && e.key !== "Delete") return;

    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    let node = selection.anchorNode;

    if (node.nodeType === 3) {
        node = node.parentNode;
    }

    let block = node;
    while (block && !block.classList?.contains("block-content")) {
        block = block.parentNode;
    }

    if (!block) return;

    // ✅ Backspace / Delete → 空ブロック削除
    if (e.key === "Backspace" || e.key === "Delete") {
        const isEmpty = block.innerText.trim() === "";

        if (!isEmpty) return;

        e.preventDefault();

        const prev = block.previousElementSibling;
        const next = block.nextElementSibling;

        block.remove();

        const target = prev || next;
        if (target) {
            const range = document.createRange();
            const sel = window.getSelection();

            range.selectNodeContents(target);
            range.collapse(false);

            sel.removeAllRanges();
            sel.addRange(range);
        }

        return;
    }

    // ✅ Shift+Enter → 改行
    if (e.shiftKey) {
        e.preventDefault();

        const br = document.createElement("br");
        const range = selection.getRangeAt(0);

        range.deleteContents();
        range.insertNode(br);

        // カーソルを後ろへ
        range.setStartAfter(br);
        range.setEndAfter(br);

        selection.removeAllRanges();
        selection.addRange(range);

        return;
    }

    // ✅ Enter → ブロック分割
    e.preventDefault();

    const newBlock = document.createElement("div");
    newBlock.className = "block-content";
    newBlock.contentEditable = "true";
    newBlock.innerHTML = "<br>";

    const wrapper = block.parentNode;
    if (!wrapper) return;

    wrapper.insertBefore(newBlock, block.nextSibling);

    // カーソル移動
    const range = document.createRange();
    const sel = window.getSelection();

    range.selectNodeContents(newBlock);
    range.collapse(true);

    sel.removeAllRanges();
    sel.addRange(range);

    // 空ブロック削除
    if (block.innerText.trim() === "") {
        const prev = block.previousElementSibling;
        block.remove();

        if (prev) {
            const range = document.createRange();
            const sel = window.getSelection();

            range.selectNodeContents(prev);
            range.collapse(false);

            sel.removeAllRanges();
            sel.addRange(range);
        }
    }
});

function openLabelModal(labelElement) {
    currentLabels = [labelElement]; // ★1個だけ配列にする

    const container = document.getElementById("modalInputs");
    container.innerHTML = "";

    const input = document.createElement("input");
    input.type = "text";
    input.value = labelElement.textContent;
    input.placeholder = "ラベル名";

    container.appendChild(input);

    document.getElementById("labelModal").classList.remove("hidden");

    input.focus();
    input.select();
}
// --------------------------------------------

// ネスト構造----------------------
// 位置情報の取得
window.getSelection()

// 挿入先
function getCurrentContainer() {
    const selection = window.getSelection();
    if (!selection.rangeCount) return editor;

    let node = selection.anchorNode;

    // テキストノード対策
    if (node.nodeType === 3) {
        node = node.parentNode;
    }

    // block-content を探す
    while (node && node !== editor) {
        if (node.classList && node.classList.contains("block-content")) {
            return node;
        }
        node = node.parentNode;
    }

    return editor; // 見つからなければ全体
}

function createLabeledBlockElement(labelText, className, bgColor = null) {
    const wrapper = document.createElement("div");
    wrapper.className = "block-wrapper " + className;

    if (bgColor) {
        wrapper.style.backgroundColor = bgColor;
    }

    const label = document.createElement("div");
    label.className = "block-label";
    label.textContent = labelText;
    label.onclick = () => openLabelModal(label);

    const content = document.createElement("div");
    content.className = "block-content";
    content.contentEditable = "true";

    wrapper.appendChild(label);
    wrapper.appendChild(content);

    return wrapper;
}
// --------------------------------------------

function insertSplitRows() {
    const select = document.getElementById("splitCountSelect");
    const count = Number(select?.value) || 2;

    const container = getCurrentContainer();

    const column = document.createElement("div");
    column.className = "split-column"; // ★縦並び用

    const labels = [];

    for (let i = 1; i <= count; i++) {
        const wrapper = document.createElement("div");
        wrapper.className = "block-wrapper split-row-block";

        const label = document.createElement("div");
        label.className = "block-label";
        label.textContent = `分割${i}`;

        labels.push(label);

        const content = document.createElement("div");
        content.className = "block-content";
        content.contentEditable = "true";
        content.innerHTML = "<br>";

        wrapper.appendChild(label);
        wrapper.appendChild(content);
        column.appendChild(wrapper);
    }

    container.appendChild(column);

    column.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

    openMultiLabelModal(labels);
}

// ----------------------
