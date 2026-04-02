const latexSymbols = [
    // 运算符
    { name: 'log', value: "\\log" },
    // 关系运算符
    { name: 'pm', value: "\\pm" },
    { name: 'times', value: "\\times" },
    { name: 'leq', value: "\\leq" },
    { name: 'eq', value: "\\eq" },
    { name: 'geq', value: "\\geq" },
    { name: 'neq', value: "\\neq" },
    { name: 'approx', value: "\\approx" },
    { name: 'prod', value: "\\prod" },
    { name: 'bigodot', value: "\\bigodot" },
    // 逻辑符号
    { name: 'exists', value: "\\exists" },
    { name: 'forall', value: "\\forall" },
    { name: 'rightarrow', value: "\\rightarrow" },
    { name: 'leftarrow', value: "\\leftarrow" },
    // 三角函数符号
    { name: 'sin', value: "\\sin" },
    { name: 'cos', value: "\\cos" },
    { name: 'tan', value: "\\tan" },
    // 函数
    { name: 'fraction', value: "\\frac{}{}" },
    { name: 'sqrt', value: "\\sqrt{}" },
    { name: 'sum', value: "\\sum_{i=0}^n" },
    // 希腊数字
    { name: 'alpha', value: "\\alpha" },
    { name: 'beta', value: "\\beta" },
    { name: 'Delta', value: "\\Delta" },
    { name: 'delta', value: "\\delta" },
    { name: 'epsilon', value: "\\epsilon" },
    { name: 'theta', value: "\\theta" },
    { name: 'lambda', value: "\\lambda" },
    { name: 'Lambda', value: "\\Lambda" },
    { name: 'phi', value: "\\phi" },
    { name: 'Phi', value: "\\Phi" },
    { name: 'omega', value: "\\omega" },
    { name: 'Omega', value: "\\Omega" },
];

export const hotKeys = [
    {
        key: '\\',
        hint: (key) => {
            if (document.getSelection()?.anchorNode?.parentElement?.getAttribute('data-type') != "math-inline") {
                return []
            }
            const results = !key ? latexSymbols : latexSymbols.filter((symbol) => symbol.name.toLowerCase().startsWith(key.toLowerCase()));
            return results.map(com => ({
                html: com.name, value: com.value
            }));
        },
    },
]

function loadRes(url) {
    return fetch(url).then(r => r.text())
}

const isMac = navigator.userAgent.includes('Mac OS');
const shortcutTip = isMac ? '⌘ ^ E' : 'Ctrl Alt E';

export async function getToolbar(resPath) {
    return [
        'outline',
        "headings",
        "bold",
        "italic",
        "strike",
        "link",
        "|",
        {
            tipPosition: 's',
            tip: `Edit In VSCode (${shortcutTip})`,
            className: 'right',
            icon: await loadRes(`${resPath}/icon/vscode.svg`),
            click() {
                handler.emit("editInVSCode", true)
            }
        },
        {
            tipPosition: 's',
            tip: `Quick open`,
            className: 'right',
            icon: await loadRes(`${resPath}/icon/codicon-files.svg`),
            click() {
                handler.emit("quickOpen", true)
            }
        },
        {
            tipPosition: 's',
            tip: 'Export To Pdf',
            className: 'right',
            icon: await loadRes(`${resPath}/icon/pdf.svg`),
            click() {
                handler.emit("export")
            }
        },
        { name: 'upload', tipPosition: 'e' },
        "|",
        {
            name: 'selectTheme',
            tipPosition: 's', tip: 'Select Theme',
            icon: 'Theme:',
            click() {
                handler.emit("theme")
            }
        },
        {
            tipPosition: 's', tip: 'Select Theme',
            icon: await loadRes(`${resPath}/icon/theme.svg`),
            click() {
                handler.emit("theme")
            }
        },
        "|",
        // "edit-mode",  // 屏蔽掉, 现版本都是针对一种模式优化
        "code-theme",
        // "|",
        "list",
        "ordered-list",
        "check",
        "table",
        "|",
        "quote",
        "line",
        "code",
        "inline-code",
        "|",
        "undo",
        "redo",
        "|",
        "preview",
        "help",
    ]
}

/**
 * 针对wysiwyg和ir两种模式对超链接做不同的处理
 */
export const openLink = () => {
    const clickCallback = e => {
        let ele = e.target;
        e.stopPropagation()
        const isSpecial = ['dblclick', 'auxclick'].includes(e.type)
        if (!isCompose(e) && !isSpecial) {
            return;
        }
        if (ele.tagName == 'A') {
            handler.emit("openLink", ele.href)
        } else if (ele.tagName == 'IMG') {
            const parent = ele.parentElement;
            if (parent?.tagName == 'A' && parent.href) {
                handler.emit("openLink", parent.href)
                return;
            }
            const src = ele.src;
            if (src?.match(/http/)) {
                handler.emit("openLink", src)
            }
        }
    }
    const content = document.querySelector(".vditor-wysiwyg");
    content.addEventListener('dblclick', clickCallback);
    content.addEventListener('click', clickCallback);
    content.addEventListener('auxclick', clickCallback);
    document.querySelector(".vditor-reset").addEventListener("scroll", e => {
        // 滚动有偏差
        handler.emit("scroll", { scrollTop: e.target.scrollTop - 70 })
    });
    document.querySelector(".vditor-ir").addEventListener('click', e => {
        let ele = e.target;
        if (ele.classList.contains('vditor-ir__link')) {
            ele = e.target.nextElementSibling?.nextElementSibling?.nextElementSibling
        }
        if (ele.classList.contains('vditor-ir__marker--link')) {
            handler.emit("openLink", ele.textContent)
        }
    });
}

export function scrollEditor(top) {
    const scrollHack = setInterval(() => {
        const editorContainer = document.querySelector(".vditor-reset");
        if (!editorContainer) return;
        editorContainer.scrollTo({ top })
        clearInterval(scrollHack)
    }, 10);
}


//监听选项改变事件
export function onToolbarClick(editor) {
    document.querySelector('.vditor-toolbar').addEventListener("click", (e) => {
        let target = e.target, type;
        for (let i = 0; i < 3; i++) {
            if (type = target.dataset.type) break;
            target = target.parentElement;
        }
        if (type == 'outline') {
            handler.emit("saveOutline", editor.vditor.options.outline.enable)
        }
    })
}

export const createContextMenu = (editor) => {
    const menu = document.getElementById('context-menu')
    document.addEventListener("mousedown", e => {
        if (!e.target?.classList?.contains('dropdown-item')) {
            menu.classList.remove('show')
            menu.style.display = 'none'
        }
    });
    document.oncontextmenu = e => {
        e.stopPropagation();
        var top = e.pageY;
        var left = e.pageX + 10;
        menu.style.display = 'block'
        menu.style.top = top + "px";
        menu.style.left = left + "px";
        menu.classList.add('show')
    }
    menu.onclick = e => {
        menu.style.display = 'none'
        menu.classList.remove('show')
        const id = e.target.getAttribute("id");
        switch (id) {
            case "copy":
                document.execCommand("copy")
                break;
            case "paste":
                if (document.getSelection()?.toString()) { document.execCommand("delete") }
                vscodeEvent.emit('command', 'office.markdown.paste')
                break;
            case "exportPdf":
                vscodeEvent.emit('export', { type: 'pdf' })
                break;
            case "exportPdfWithoutOutline":
                vscodeEvent.emit('export', { type: 'pdf', withoutOutline: true })
                break;
            case "exportDocx":
                vscodeEvent.emit('export', { type: 'docx' })
                break;
            case "exportHtml":
                vscodeEvent.emit('export', { type: 'html' })
                break;
        }
    }
}

export const imageParser = (viewAbsoluteLocal) => {
    if (!viewAbsoluteLocal) return;
    var observer = new MutationObserver(mutationList => {
        for (var mutation of mutationList) {
            for (var node of mutation.addedNodes) {
                if (!node.querySelector) continue;
                const imgs = node.querySelectorAll('img')
                for (const img of imgs) {
                    const url = img.src;
                    if (url.startsWith("http")) { continue; }
                    if (url.startsWith("vscode-webview-resource") || url.includes("file:///")) {
                        img.src = `https://file+.vscode-resource.vscode-cdn.net/${url.split("file:///")[1]}`
                    }
                }
            }
        }
    });
    observer.observe(document, {
        childList: true,
        subtree: true
    });
}

/**
 * 当鼠标悬停在两个块级元素（图片、表格等）之间时，显示"点击添加一行"按钮
 */
export function enableInsertLineBetweenBlocks() {
    const editorArea = document.querySelector('.vditor-wysiwyg .vditor-reset');
    if (!editorArea) return;

    // 创建提示按钮
    const btn = document.createElement('div');
    btn.style.cssText = 'position:fixed;z-index:997;display:none;height:24px;line-height:24px;padding:0 12px;background:#007acc;color:#fff;font-size:12px;border-radius:12px;cursor:pointer;pointer-events:auto;user-select:none;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.2);';
    btn.textContent = '+ 点击添加一行';
    document.body.appendChild(btn);

    // 分隔线（水平虚线提示插入位置）
    const line = document.createElement('div');
    line.style.cssText = 'position:fixed;z-index:996;display:none;height:0;border-top:2px dashed #007acc;pointer-events:none;';
    document.body.appendChild(line);

    let targetGap = null; // { before: Element, after: Element }

    function isBlockElement(el) {
        if (!el || el.nodeType !== 1) return false;
        const tag = el.tagName;
        // 图片段落、表格、hr、代码块等块级元素
        if (tag === 'HR' || tag === 'TABLE' || tag === 'PRE') return true;
        if (tag === 'P' && el.querySelector('img')) return true;
        if (tag === 'DIV' && el.querySelector('img')) return true;
        return false;
    }

    editorArea.addEventListener('mousemove', e => {
        // 找到鼠标下方最近的块级子元素
        const children = editorArea.children;
        let before = null, after = null;

        for (let i = 0; i < children.length - 1; i++) {
            const curr = children[i];
            const next = children[i + 1];
            const currRect = curr.getBoundingClientRect();
            const nextRect = next.getBoundingClientRect();

            // 鼠标在两个元素之间的间隙中（上一个底部到下一个顶部）
            const gapTop = currRect.bottom;
            const gapBottom = nextRect.top;
            const gapHeight = gapBottom - gapTop;

            // 扩大检测范围：间隙本身 + 上下各 8px
            if (e.clientY >= gapTop - 8 && e.clientY <= gapBottom + 8) {
                // 至少一侧是块级元素（图片、表格等）
                if (isBlockElement(curr) || isBlockElement(next)) {
                    before = curr;
                    after = next;
                    break;
                }
            }
        }

        if (before && after) {
            targetGap = { before, after };
            const bRect = before.getBoundingClientRect();
            const aRect = after.getBoundingClientRect();
            const midY = (bRect.bottom + aRect.top) / 2;
            const left = Math.max(bRect.left, aRect.left);
            const right = Math.min(bRect.right, aRect.right);
            const centerX = (left + right) / 2;

            // 显示虚线
            line.style.display = 'block';
            line.style.top = midY + 'px';
            line.style.left = left + 'px';
            line.style.width = (right - left) + 'px';

            // 显示按钮（居中在虚线上）
            btn.style.display = 'block';
            btn.style.top = (midY - 12) + 'px';
            btn.style.left = (centerX - btn.offsetWidth / 2) + 'px';
        } else {
            targetGap = null;
            btn.style.display = 'none';
            line.style.display = 'none';
        }
    });

    // 鼠标离开编辑区时隐藏
    editorArea.addEventListener('mouseleave', () => {
        targetGap = null;
        btn.style.display = 'none';
        line.style.display = 'none';
    });

    // 点击按钮：在两个元素之间插入空行
    btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        if (!targetGap) return;

        const newP = document.createElement('p');
        newP.setAttribute('data-block', '0');
        newP.innerHTML = '<br>';
        targetGap.before.after(newP);

        // 把光标放到新行
        const range = document.createRange();
        range.setStart(newP, 0);
        range.collapse(true);
        const sel = document.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        newP.focus();

        // 触发内容变更保存
        editorArea.dispatchEvent(new Event('input', { bubbles: true }));

        // 隐藏按钮
        btn.style.display = 'none';
        line.style.display = 'none';
        targetGap = null;
    });
}

/**
 * 图片拖拽缩放功能
 * - position: fixed 保证控制框始终跟随图片
 * - 缩放结束后将 ![alt](src) 替换为 <img src width> 写入 markdown，持久化尺寸
 */
export function enableImageResize(editor) {
    const editorArea = document.querySelector('.vditor-wysiwyg .vditor-reset');
    if (!editorArea) return;

    let currentImg = null;
    let resizing = false;
    let startX = 0, startW = 0, startH = 0, aspectRatio = 1;
    let activeHandle = null;

    // ---- 创建 fixed 定位的控制框 ----
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;z-index:999;pointer-events:none;display:none;border:2px solid #1a73e8;box-sizing:border-box;';

    const dirs = ['nw','ne','sw','se','w','e'];
    dirs.forEach(dir => {
        const h = document.createElement('div');
        h.dataset.dir = dir;
        const base = 'position:absolute;width:10px;height:10px;background:#1a73e8;border:1px solid #fff;border-radius:2px;pointer-events:auto;';
        const pos = {
            nw: 'left:-5px;top:-5px;cursor:nwse-resize;',
            ne: 'right:-5px;top:-5px;cursor:nesw-resize;',
            sw: 'left:-5px;bottom:-5px;cursor:nesw-resize;',
            se: 'right:-5px;bottom:-5px;cursor:nwse-resize;',
            w:  'left:-5px;top:calc(50% - 5px);cursor:ew-resize;',
            e:  'right:-5px;top:calc(50% - 5px);cursor:ew-resize;',
        };
        h.style.cssText = base + pos[dir];
        box.appendChild(h);
    });

    const label = document.createElement('div');
    label.style.cssText = 'position:absolute;bottom:-24px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.75);color:#fff;font-size:11px;padding:2px 8px;border-radius:3px;white-space:nowrap;pointer-events:none;';
    box.appendChild(label);
    document.body.appendChild(box);

    // ---- 定位控制框到图片位置（viewport 坐标 → fixed） ----
    function syncOverlay(img) {
        const r = img.getBoundingClientRect();
        box.style.left = r.left + 'px';
        box.style.top = r.top + 'px';
        box.style.width = r.width + 'px';
        box.style.height = r.height + 'px';
        box.style.display = 'block';
        label.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
    }

    function select(img) {
        deselect();
        currentImg = img;
        syncOverlay(img);
    }

    function deselect() {
        currentImg = null;
        box.style.display = 'none';
    }

    // ---- 点击图片选中 ----
    editorArea.addEventListener('mousedown', e => {
        if (resizing) return;
        if (e.target.tagName === 'IMG' && !e.target.closest('.vditor-toc')) {
            e.preventDefault();
            select(e.target);
        } else if (!e.target.closest('[data-dir]')) {
            deselect();
        }
    });

    // ---- 拖拽开始 ----
    box.addEventListener('mousedown', e => {
        const h = e.target.closest('[data-dir]');
        if (!h || !currentImg) return;
        e.preventDefault();
        e.stopPropagation();
        resizing = true;
        activeHandle = h.dataset.dir;
        startX = e.clientX;
        const r = currentImg.getBoundingClientRect();
        startW = r.width;
        startH = r.height;
        aspectRatio = startH / startW;
    });

    // ---- 拖拽中 ----
    document.addEventListener('mousemove', e => {
        if (!resizing || !currentImg) return;
        e.preventDefault();
        const dx = e.clientX - startX;
        let newW, newH;
        if (activeHandle === 'e') {
            newW = Math.max(30, startW + dx); newH = startH;
        } else if (activeHandle === 'w') {
            newW = Math.max(30, startW - dx); newH = startH;
        } else if (activeHandle === 'se' || activeHandle === 'ne') {
            newW = Math.max(30, startW + dx); newH = newW * aspectRatio;
        } else {
            newW = Math.max(30, startW - dx); newH = newW * aspectRatio;
        }
        currentImg.style.width = Math.round(newW) + 'px';
        currentImg.style.height = Math.round(newH) + 'px';
        syncOverlay(currentImg);
    });

    // ---- 拖拽结束：写入 markdown 持久化 ----
    document.addEventListener('mouseup', () => {
        if (!resizing) return;
        resizing = false;
        activeHandle = null;
        if (!currentImg) return;

        const width = Math.round(currentImg.getBoundingClientRect().width);
        const filename = basename(currentImg.getAttribute('src') || '');
        if (!filename) return;

        // 保存滚动位置
        const scrollTop = editorArea.scrollTop;

        let md = editor.getValue();
        const esc = filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        // 已经是 <img> 标签 → 更新 width
        const htmlRe = new RegExp(`(<img\\s[^>]*?${esc}[^>]*?)(?:\\s+width=["'][^"']*["'])?(\\s*\\/?>)`);
        if (htmlRe.test(md)) {
            md = md.replace(htmlRe, `$1 width="${width}"$2`);
        } else {
            // markdown 图片 ![alt](src) → 转成 <img> 标签
            const mdRe = new RegExp(`!\\[([^\\]]*)\\]\\(([^)]*?${esc}[^)]*)\\)`);
            md = md.replace(mdRe, (_, alt, src) => `<img src="${src}" alt="${alt}" width="${width}">`);
        }

        editor.setValue(md);
        handler.emit("save", md);

        // 重新选中图片（setValue 会重建 DOM）
        setTimeout(() => {
            editorArea.scrollTop = scrollTop;
            for (const img of editorArea.querySelectorAll('img')) {
                if (basename(img.getAttribute('src') || '') === filename) {
                    select(img);
                    return;
                }
            }
        }, 300);
    });

    function basename(src) {
        try { src = decodeURIComponent(src); } catch (e) { }
        return src.split('/').pop().split('?')[0].split('#')[0];
    }

    // ---- 滚动 / 窗口大小变化时同步控制框 ----
    editorArea.addEventListener('scroll', () => {
        if (currentImg && !resizing) syncOverlay(currentImg);
    });
    window.addEventListener('resize', () => {
        if (currentImg && !resizing) syncOverlay(currentImg);
    });
}

function matchShortcut(hotkey, event) {

    const matchAlt = hotkey.match(/!/) != null == event.altKey
    const matchMeta = hotkey.match(/⌘/) != null == event.metaKey
    const matchCtrl = hotkey.match(/\^/) != null == event.ctrlKey
    const matchShifter = hotkey.match(/\+/) != null == event.shiftKey

    if (matchAlt && matchCtrl && matchShifter && matchMeta) {
        return hotkey.match(new RegExp(`\\b${event.key}\\b`, "i"))
    }

}


/**
 * 自动补全符号
 */
// const keys = ['"', "{", "("];
const keyCodes = [222, 219, 57];
export const autoSymbol = (handler, editor, config) => {
    let _exec = document.execCommand.bind(document)
    document.execCommand = (cmd, ...args) => {
        if (cmd === 'delete') {
            setTimeout(() => {
                return _exec(cmd, ...args)
            })
        } else {
            return _exec(cmd, ...args)
        }
    }
    window.addEventListener('keydown', async e => {
        // --- / *** / ___ + Enter → 分割线
        if (e.key === 'Enter') {
            const sel = document.getSelection();
            const node = sel?.anchorNode;
            if (node) {
                const block = node.nodeType === 3 ? node.parentElement : node;
                const p = block?.closest('p[data-block="0"]');
                if (p && /^-{3,}$|^\*{3,}$|^_{3,}$/.test(p.textContent.trim())) {
                    e.preventDefault();
                    e.stopPropagation();
                    // 用 setValue 重新解析，Lute 会把独立的 --- 渲染为 <hr>
                    const scrollTop = document.querySelector('.vditor-reset')?.scrollTop || 0;
                    const md = editor.getValue();
                    editor.setValue(md);
                    handler.emit("save", md);
                    setTimeout(() => {
                        const el = document.querySelector('.vditor-reset');
                        if (el) el.scrollTop = scrollTop;
                    }, 200);
                    return;
                }
            }
        }

        if (matchShortcut('^⌘e', e) || matchShortcut('^!e', e)) {
            e.stopPropagation();
            e.preventDefault();
            return handler.emit("editInVSCode", true);
        }

        if (isMac && config.preventMacOptionKey && e.altKey && e.shiftKey && ['Digit1', 'Digit2', 'KeyW'].includes(e.code)) {
            return e.preventDefault();
        }
        if (e.code == 'F12') return handler.emit('developerTool')
        if (isCompose(e)) {
            if (e.altKey && isMac) {
                e.preventDefault()
            }
            // 禁用 Cmd/Ctrl+Z 撤销，防止误触
            if (e.code === 'KeyZ' && !e.shiftKey) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            // Cmd/Ctrl+M → 选中文本转为行内公式 $...$
            if (e.code === 'KeyM') {
                const selected = document.getSelection()?.toString();
                if (selected) {
                    e.preventDefault();
                    e.stopPropagation();
                    // 用 insertText 原子替换选中文本
                    document.execCommand('insertText', false, `$${selected}$`);
                    // 延迟触发 setValue 让 Lute 重新解析，渲染为公式
                    const scrollTop = document.querySelector('.vditor-reset')?.scrollTop || 0;
                    setTimeout(() => {
                        const md = editor.getValue();
                        editor.setValue(md);
                        handler.emit("save", md);
                        setTimeout(() => {
                            const el = document.querySelector('.vditor-reset');
                            if (el) el.scrollTop = scrollTop;
                        }, 200);
                    }, 50);
                    return;
                }
            }
            switch (e.code) {
                case 'KeyS':
                    vscodeEvent.emit("doSave", editor.getValue());
                    e.stopPropagation();
                    e.preventDefault();
                    break;
                case 'KeyV':
                    if (e.shiftKey) {
                        const text = await navigator.clipboard.readText();
                        if (text) document.execCommand('insertText', false, text.trim());
                        e.stopPropagation();
                    }
                    else if (document.getSelection()?.toString()) {
                        // 修复剪切后选中文本没有被清除
                        document.execCommand("delete")
                    }
                    e.preventDefault();
                    break;
            }
        }
        if (!keyCodes.includes(e.keyCode)) return;
        const selectText = document.getSelection().toString();
        if (selectText != "") { return; }
        if (e.key == '(') {
            document.execCommand('insertText', false, ')');
            document.getSelection().modify('move', 'left', 'character')
        } else if (e.key == '{') {
            document.execCommand('insertText', false, '}');
            document.getSelection().modify('move', 'left', 'character')
        } else if (e.key == '"') {
            document.execCommand('insertText', false, e.key);
            document.getSelection().modify('move', 'left', 'character')
        }
    }, isMac ? true : undefined)

    window.onresize = () => {
        document.getElementById('vditor').style.height = `${document.documentElement.clientHeight}px`
    }
    let app;
    let needFocus = false;
    window.onblur = () => {
        if (!app) { app = document.querySelector('.vditor-reset'); }
        // 纯文本没有offsetTop, 所以需要拿父节点
        const targetNode = document.getSelection()?.baseNode?.parentNode;
        // 如果编辑器现在没有获得焦点, 则无需重获焦点
        if (!app?.contains(targetNode)) {
            needFocus = false;
            return;
        }
        // 判断是否需要聚焦
        const curPosition = targetNode?.offsetTop ?? 0;
        const appPosition = app?.scrollTop ?? 0;
        if (appPosition - curPosition < window.innerHeight) {
            needFocus = true;
        }
    }
    window.onfocus = () => {
        if (!app) { app = document.querySelector('.vditor-reset'); }
        if (needFocus) {
            app.focus()
            needFocus = false;
        }
    }
}

/**
 * 滚动/点击时高亮大纲中对应的标题项
 */
export function enableOutlineHighlight() {
    // 延迟启动，等 Vditor 完全渲染完毕
    setTimeout(_initOutlineHighlight, 1000);
}

function _initOutlineHighlight() {
    const editorArea = document.querySelector('.vditor-wysiwyg .vditor-reset');
    if (!editorArea) return;

    let ticking = false;

    function highlightCurrent() {
        const outlineItems = document.querySelectorAll('.vditor-outline__content li > span[data-target-id]');
        if (!outlineItems.length) return;

        const scrollTop = editorArea.scrollTop;
        let activeItem = null;

        // 遍历每个大纲项，通过 data-target-id 找到对应标题元素，
        // 取最后一个 offsetTop <= scrollTop + 容差 的标题
        for (const item of outlineItems) {
            const targetId = item.getAttribute('data-target-id');
            const heading = document.getElementById(targetId);
            if (!heading) continue;
            if (heading.offsetTop <= scrollTop + 30) {
                activeItem = item;
            }
        }
        // 如果都在下方（scrollTop 在最顶部），高亮第一个
        if (!activeItem && outlineItems.length) activeItem = outlineItems[0];

        outlineItems.forEach(item => {
            if (item === activeItem) {
                item.classList.add('outline-item--active');
                // 确保高亮项在大纲面板中可见
                const panel = item.closest('.vditor-outline');
                if (panel) {
                    const itemRect = item.getBoundingClientRect();
                    const panelRect = panel.getBoundingClientRect();
                    if (itemRect.top < panelRect.top || itemRect.bottom > panelRect.bottom) {
                        item.scrollIntoView({ block: 'nearest' });
                    }
                }
            } else {
                item.classList.remove('outline-item--active');
            }
        });
    }

    editorArea.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                highlightCurrent();
                ticking = false;
            });
            ticking = true;
        }
    });

    // 点击编辑区也更新（光标移动到其他位置）
    editorArea.addEventListener('click', () => setTimeout(highlightCurrent, 50));
    // 初始执行
    highlightCurrent();
    // 内容变化后更新
    const observer = new MutationObserver(() => setTimeout(highlightCurrent, 300));
    observer.observe(editorArea, { childList: true, subtree: true });
}