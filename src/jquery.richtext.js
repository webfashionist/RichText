/*!
 RichText: WYSIWYG editor developed as jQuery plugin

 @name RichText
 @version 1.2.1
 @author https://github.com/webfashionist - Bob Schockweiler - richtext@webfashion.eu
 @license GNU AFFERO GENERAL PUBLIC LICENSE Version 3
 @preserve

 Copyright (C) 2020 Bob Schockweiler ( richtext@webfashion.eu )

 This program is free software: you can redistribute it and/or modify
 it under the terms of the GNU Affero General Public License as published
 by the Free Software Foundation, either version 3 of the License, or
 (at your option) any later version.

 This program is distributed in the hope that it will be useful,
 but WITHOUT ANY WARRANTY; without even the implied warranty of
 MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 GNU Affero General Public License for more details.

 You should have received a copy of the GNU Affero General Public License
 along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

(function ($) {

    $.fn.richText = function (options) {

        // set default options
        // and merge them with the parameter options
        const settings = $.extend({
            // text formatting
            bold: true,
            italic: true,
            underline: true,

            // text alignment
            leftAlign: true,
            centerAlign: true,
            rightAlign: true,
            justify: true,

            // lists
            ol: true,
            ul: true,

            // title
            heading: true,

            // fonts
            fonts: true,
            fontList: ["Arial",
                "Arial Black",
                "Comic Sans MS",
                "Courier New",
                "Geneva",
                "Georgia",
                "Helvetica",
                "Impact",
                "Lucida Console",
                "Tahoma",
                "Times New Roman",
                "Verdana"
            ],
            fontColor: true,
            backgroundColor: true,
            fontSize: true,
            fontSizes: undefined,

            // uploads
            imageUpload: true,
            fileUpload: true,

            // media
            videoEmbed: true,

            // link
            urls: true,

            // tables
            table: true,

            // code
            removeStyles: true,
            code: true,

            // colors
            colors: [],

            // dropdowns
            fileHTML: '',
            imageHTML: '',

            // translations
            translations: {
                'title': 'Title',
                'white': 'White',
                'black': 'Black',
                'brown': 'Brown',
                'beige': 'Beige',
                'darkBlue': 'Dark Blue',
                'blue': 'Blue',
                'lightBlue': 'Light Blue',
                'darkRed': 'Dark Red',
                'red': 'Red',
                'darkGreen': 'Dark Green',
                'green': 'Green',
                'purple': 'Purple',
                'darkTurquois': 'Dark Turquois',
                'turquois': 'Turquois',
                'darkOrange': 'Dark Orange',
                'orange': 'Orange',
                'yellow': 'Yellow',
                'imageURL': 'Image URL',
                'altText': 'Alternative text',
                'fileURL': 'File URL',
                'linkText': 'Link text',
                'url': 'URL',
                'size': 'Size',
                'responsive': 'Responsive',
                'text': 'Text',
                'openIn': 'Open in',
                'sameTab': 'Same tab',
                'newTab': 'New tab',
                'align': 'Align',
                'left': 'Left',
                'justify': 'Justify',
                'center': 'Center',
                'right': 'Right',
                'rows': 'Rows',
                'columns': 'Columns',
                'add': 'Add',
                'pleaseEnterURL': 'Please enter an URL',
                'videoURLnotSupported': 'Video URL not supported',
                'pleaseSelectImage': 'Please select an image',
                'pleaseSelectFile': 'Please select a file',
                'bold': 'Bold',
                'italic': 'Italic',
                'underline': 'Underline',
                'alignLeft': 'Align left',
                'alignCenter': 'Align centered',
                'alignRight': 'Align right',
                'addOrderedList': 'Ordered list',
                'addUnorderedList': 'Unordered list',
                'addHeading': 'Heading/title',
                'addFont': 'Font',
                'addFontColor': 'Font color',
                'addBackgroundColor': 'Background color',
                'bodyText': 'Standard text',
                'addFontSize': 'Font size',
                'addImage': 'Add image',
                'addVideo': 'Add video',
                'addFile': 'Add file',
                'addURL': 'Add URL',
                'addTable': 'Add table',
                'removeStyles': 'Remove styles',
                'code': 'Show HTML code',
                'undo': 'Undo',
                'redo': 'Redo',
                'save': 'Save',
                'close': 'Close',
                'help': 'Help',
                'words': 'word(s)',
            },

            // privacy
            youtubeCookies: false,

            // preview
            preview: false,

            // placeholder
            placeholder: '',

            // dev settings
            useSingleQuotes: false,
            height: 0,
            heightPercentage: 0,
            adaptiveHeight: false,
            id: "",
            class: "",
            useParagraph: false,
            maxlength: 0,
            maxlengthIncludeHTML: false,
            wordCount: false,
            callback: undefined,
            useTabForNext: false,
            save: false,
            saveCallback: undefined,
            saveOnBlur: 0,
            undoRedo: true,
        }, options);

        /*
         * Built-in HTML sanitizer.
         * Input HTML is parsed only inside an inert <template>.
         * All output nodes are created afresh from an
         * allowlist, so no executable element/attribute is copied into output.
         * This is not intended to sanitize markup outside RichText's scope.
         */
        const richTextContentTags = new Set((
            'a abbr address article aside b bdi bdo blockquote br caption center cite code col colgroup ' +
            'dd del details dfn div dl dt em figcaption figure font footer h1 h2 h3 h4 h5 h6 header ' +
            'hgroup hr i img ins kbd li main mark nav ol p pre q rp rt ruby s samp section small ' +
            'span strike strong sub summary sup table tbody td tfoot th thead time tr tt u ul var wbr iframe'
        ).split(' '));
        const richTextToolbarTags = new Set((
            'a abbr b br button div em fieldset font h1 h2 h3 h4 h5 h6 hr i img input label ' +
            'legend li ol optgroup option p select small span strong table tbody td textarea th tr u ul'
        ).split(' '));
        const richTextDiscardTags = new Set((
            'script style svg math object embed applet base meta link template noscript ' +
            'noembed noframes frameset frame portal canvas audio video source track ' +
            'plaintext xmp iframe srcdoc'
        ).split(' '));
        const richTextGlobalAttributes = new Set((
            'title alt dir lang align width height border cellpadding cellspacing colspan rowspan ' +
            'valign bgcolor color face size start reversed type cite datetime datetime2 ' +
            'open scope headers abbr char charoff span'
        ).split(' '));
        const richTextToolbarAttributes = new Set((
            'id name value type placeholder selected checked disabled readonly required multiple ' +
            'accept autocomplete rows cols min max step maxlength for tabindex role aria-label ' +
            'aria-hidden aria-describedby data-command data-option data-editor'
        ).split(' '));
        const richTextCssProperties = new Set((
            'color background-color font-size font-family font-weight font-style font-variant ' +
            'text-decoration text-decoration-line text-decoration-color text-align text-indent ' +
            'text-transform letter-spacing line-height word-spacing vertical-align white-space ' +
            'word-break overflow-wrap border border-color border-style border-width ' +
            'border-top border-right border-bottom border-left border-collapse border-spacing ' +
            'margin margin-top margin-right margin-bottom margin-left ' +
            'padding padding-top padding-right padding-bottom padding-left ' +
            'width height min-width min-height max-width max-height float clear display'
        ).split(' '));
        const richTextVoidTags = new Set('br col hr img input wbr'.split(' '));

        function safeRichTextURL(input, kind) {
            if (typeof input !== 'string') return null;
            const value = input.trim();
            if (!value || /[\x00-\x1f\x7f]/.test(value)) return null;
            try {
                const parsed = new URL(value, document.baseURI);
                if (parsed.username || parsed.password) return null;
                if (/^https?:$/.test(parsed.protocol)) return value;
                if (kind === 'link' && /^(mailto:|tel:)$/.test(parsed.protocol)) return value;
                if (kind === 'image' && parsed.protocol === 'blob:' &&
                    parsed.origin === window.location.origin) return value;
                if (kind === 'image' && parsed.protocol === 'data:' &&
                    /^data:image\/(?:png|jpeg|gif|webp|avif);base64,[a-z0-9+/]+={0,2}$/i.test(value)) {
                    return value;
                }
            } catch (_) { /* Invalid URL; reject. */ }
            return null;
        }

        function safeRichTextEmbed(src) {
            if (!src || typeof src !== 'string') return false;
            try {
                const url = new URL(src, document.baseURI);
                if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
                const host = url.hostname.toLowerCase();
                const path = url.pathname;
                if ((host === 'www.youtube.com' || host === 'www.youtube-nocookie.com') &&
                    /^\/embed\/[A-Za-z0-9_-]{11}$/.test(path)) return true;
                if (host === 'player.vimeo.com' && /^\/video\/[0-9]+$/.test(path)) return true;
                if (host === 'www.dailymotion.com' && /^\/embed\/video\/[A-Za-z0-9]+$/.test(path)) return true;
                if (host === 'www.facebook.com' && path === '/plugins/video.php') {
                    const href = url.searchParams.get('href');
                    if (!href) return false;
                    const video = new URL(href);
                    return video.protocol === 'https:' &&
                        ['facebook.com', 'www.facebook.com', 'm.facebook.com'].includes(video.hostname) &&
                        /^\/.+\/videos\/[0-9]+\/?$/.test(video.pathname);
                }
            } catch (_) { /* Invalid video URL; reject. */ }
            return false;
        }

        function safeRichTextCss(source, target, tag, cls, toolbar) {
            const sourceStyle = source.style;
            if (!sourceStyle) return;
            for (let i = 0; i < sourceStyle.length; i++) {
                const property = sourceStyle.item(i).toLowerCase();
                const value = sourceStyle.getPropertyValue(property);
                if (!richTextCssProperties.has(property) && property !== 'position' &&
                    property !== 'left' && property !== 'top' && property !== 'overflow') continue;
                // No CSS URLs, arbitrary CSS variables, escapes or CSS script primitives.
                if (value.length > 300 || /[\x00-\x1f\x7f\\]/.test(value) ||
                    /url\s*\(|expression\s*\(|image-set\s*\(|var\s*\(|attr\s*\(|@import|behavior/i.test(value)) continue;
                const responsiveFrame = tag === 'iframe' && source.parentElement &&
                    source.parentElement.localName === 'div' &&
                    source.parentElement.classList.contains('videoEmbed');
                if (property === 'position') {
                    if (!((tag === 'div' && cls.split(/\s+/).includes('videoEmbed') && value === 'relative') ||
                        (responsiveFrame && value === 'absolute'))) continue;
                } else if (property === 'left' || property === 'top') {
                    if (!responsiveFrame) continue;
                } else if (property === 'overflow') {
                    if (tag !== 'iframe' || value !== 'hidden') continue;
                }
                // CSS.supports is optional; unsupported styles simply do not apply.
                if (window.CSS && window.CSS.supports && !window.CSS.supports(property, value)) continue;
                target.style.setProperty(property, value);
            }
        }

        function sanitizeRichTextMarkup(html, toolbar) {
            // No dynamic markup from this input is attached to the live DOM.
            const inert = document.createElement('template');
            inert.innerHTML = String(html == null ? '' : html);
            const output = document.createElement('template');
            const allowed = toolbar ? richTextToolbarTags : richTextContentTags;
            let nodesSeen = 0;

            function copyChildren(from, to, depth) {
                if (depth > 128) return;
                for (const child of Array.from(from.childNodes)) {
                    if (++nodesSeen > 100000) return;
                    if (child.nodeType === Node.TEXT_NODE) {
                        to.appendChild(document.createTextNode(child.nodeValue));
                        continue;
                    }
                    if (child.nodeType !== Node.ELEMENT_NODE) continue;
                    // SVG/MathML and all foreign namespaces are rejected as a whole.
                    if (child.namespaceURI !== 'http://www.w3.org/1999/xhtml') continue;
                    const tag = child.localName.toLowerCase();
                    if (richTextDiscardTags.has(tag) && tag !== 'iframe') continue;
                    if (tag === 'iframe' && (toolbar || !safeRichTextEmbed(child.getAttribute('src')))) continue;
                    if (!allowed.has(tag)) {
                        // Drop active/embedded controls, but retain text of benign unknown tags.
                        if (['form', 'button', 'input', 'select', 'textarea', 'option',
                            'textarea', 'fieldset'].includes(tag) && !toolbar) continue;
                        copyChildren(child, to, depth + 1);
                        continue;
                    }

                    const safe = document.createElement(tag);
                    const cls = child.getAttribute('class') || '';
                    if (cls && cls.length <= 512) safe.setAttribute('class', cls);
                    for (const attribute of Array.from(child.attributes)) {
                        const key = attribute.name.toLowerCase();
                        const value = attribute.value;
                        if (/^on/i.test(key) || value.length > 8192) continue;
                        if (key === 'class' || key === 'style' || key === 'src' ||
                            key === 'href' || key === 'target' || key === 'rel') continue;
                        if (key === 'srcdoc' || key === 'formaction' || key === 'xmlns' ||
                            key === 'nonce' || key === 'is' || key === 'autofocus' ||
                            key.startsWith('xlink:')) continue;
                        if (tag === 'iframe') {
                            if (!['width', 'height', 'frameborder', 'scrolling', 'allowfullscreen',
                                'webkitallowfullscreen', 'mozallowfullscreen', 'allowtransparency'].includes(key)) continue;
                        } else if (!richTextGlobalAttributes.has(key) &&
                            !(toolbar && richTextToolbarAttributes.has(key)) &&
                            !/^aria-[a-z0-9-]{1,40}$/.test(key)) continue;
                        if (key === 'id' || key === 'name') {
                            if (!toolbar || !/^[A-Za-z][\w-]{0,100}$/.test(value)) continue;
                        }
                        if (['width', 'height', 'colspan', 'rowspan', 'cellpadding', 'cellspacing',
                                'border', 'rows', 'cols', 'maxlength'].includes(key) &&
                            !/^[0-9]{1,5}(?:%|px)?$/.test(value)) continue;
                        if (key === 'type' && tag === 'input' &&
                            !['text','url','file','hidden','checkbox','radio','number','email'].includes(value.toLowerCase())) continue;
                        safe.setAttribute(key, value);
                    }
                    if (child.hasAttribute('style')) safeRichTextCss(child, safe, tag, cls, toolbar);

                    if (tag === 'a') {
                        const href = safeRichTextURL(child.getAttribute('href'), 'link');
                        if (href !== null) safe.setAttribute('href', href);
                        const target = child.getAttribute('target');
                        if (target === '_blank' || target === '_self') {
                            safe.setAttribute('target', target);
                            if (target === '_blank') safe.setAttribute('rel', 'noopener noreferrer');
                        }
                    } else if (tag === 'img') {
                        const src = safeRichTextURL(child.getAttribute('src'), 'image');
                        if (src !== null) safe.setAttribute('src', src);
                        else continue; // An image without a trusted URL is not useful.
                    } else if (tag === 'iframe') {
                        safe.setAttribute('src', child.getAttribute('src'));
                        safe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation allow-popups');
                        safe.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture');
                        safe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
                        safe.setAttribute('allowfullscreen', '');
                    }
                    to.appendChild(safe);
                    if (!richTextVoidTags.has(tag)) copyChildren(child, safe, depth + 1);
                }
            }

            copyChildren(inert.content, output.content, 0);
            return output.innerHTML;
        }

        function sanitizeRichTextHtml(html) {
            return sanitizeRichTextMarkup(html, false);
        }

        function sanitizeRichTextToolbarHtml(html) {
            return sanitizeRichTextMarkup(html, true);
        }

        settings.imageHTML = sanitizeRichTextToolbarHtml(settings.imageHTML);
        settings.fileHTML = sanitizeRichTextToolbarHtml(settings.fileHTML);
        /* End built-in security layer. */

        /* prepare toolbar */
        let $inputElement = $(this);
        $inputElement.addClass("richText-initial");
        let $editor,
            $toolbarList = $('<ul />'),
            $toolbarElement = $('<li />'),
            $btnBold = $('<a />', {
                class: "richText-btn",
                "data-command": "bold",
                title: settings.translations.bold,
                name: 'bold',
                "aria-label": settings.translations.bold,
                "aria-role": "button",
                html: '<span class="fa fa-bold"></span>'
            }), // bold
            $btnItalic = $('<a />', {
                class: "richText-btn",
                "data-command": "italic",
                title: settings.translations.italic,
                name: 'italic',
                "aria-label": settings.translations.italic,
                "aria-role": "button",
                html: '<span class="fa fa-italic"></span>'
            }), // italic
            $btnUnderline = $('<a />', {
                class: "richText-btn",
                "data-command": "underline",
                title: settings.translations.underline,
                name: 'underline',
                "aria-label": settings.translations.underline,
                "aria-role": "button",
                html: '<span class="fa fa-underline"></span>'
            }), // underline
            $btnJustify = $('<a />', {
                class: "richText-btn",
                "data-command": "justifyFull",
                title: settings.translations.justify,
                name: 'justify',
                "aria-label": settings.translations.justify,
                "aria-role": "button",
                html: '<span class="fa fa-align-justify"></span>'
            }), // left align
            $btnLeftAlign = $('<a />', {
                class: "richText-btn",
                "data-command": "justifyLeft",
                title: settings.translations.alignLeft,
                name: 'alignLeft',
                "aria-label": settings.translations.alignLeft,
                "aria-role": "button",
                html: '<span class="fa fa-align-left"></span>'
            }), // left align
            $btnCenterAlign = $('<a />', {
                class: "richText-btn",
                "data-command": "justifyCenter",
                title: settings.translations.alignCenter,
                name: 'alignCenter',
                "aria-label": settings.translations.alignCenter,
                "aria-role": "button",
                html: '<span class="fa fa-align-center"></span>'
            }), // centered
            $btnRightAlign = $('<a />', {
                class: "richText-btn",
                "data-command": "justifyRight",
                title: settings.translations.alignRight,
                name: 'alignRight',
                "aria-label": settings.translations.alignRight,
                "aria-role": "button",
                html: '<span class="fa fa-align-right"></span>'
            }), // right align
            $btnOL = $('<a />', {
                class: "richText-btn",
                "data-command": "insertOrderedList",
                title: settings.translations.addOrderedList,
                name: 'addOrderedList',
                "aria-label": settings.translations.addOrderedList,
                "aria-role": "button",
                html: '<span class="fa fa-list-ol"></span>'
            }), // ordered list
            $btnUL = $('<a />', {
                class: "richText-btn",
                "data-command": "insertUnorderedList",
                title: settings.translations.addUnorderedList,
                name: 'addUnorderedList',
                "aria-label": settings.translations.addUnorderedList,
                "aria-role": "button",
                html: '<span class="fa fa-list"></span>'
            }), // unordered list
            $btnHeading = $('<a />', {
                class: "richText-btn",
                title: settings.translations.addHeading,
                name: 'addHeading',
                "aria-label": settings.translations.addHeading,
                "aria-role": "button",
                html: '<span class="fa fa-header fa-heading"></span>'
            }), // title/header
            $btnFont = $('<a />', {
                class: "richText-btn",
                title: settings.translations.addFont,
                name: 'addFont',
                "aria-label": settings.translations.addFont,
                "aria-role": "button",
                html: '<span class="fa fa-font"></span>'
            }), // font color
            $btnFontColor = $('<a />', {
                class: "richText-btn",
                title: settings.translations.addFontColor,
                name: 'addFontColor',
                "aria-label": settings.translations.addFontColor,
                "aria-role": "button",
                html: '<span class="fa fa-pencil fa-pencil-alt"></span>'
            }), // font color
            $btnBackgroundColor = $('<a />', {
                class: "richText-btn",
                title: settings.translations.addBackgroundColor,
                name: 'addBackgroundColor',
                "aria-label": settings.translations.addBackgroundColor,
                "aria-role": "button",
                html: '<span class="fa fa-paint-brush"></span>'
            }), // background color
            $btnFontSize = $('<a />', {
                class: "richText-btn",
                title: settings.translations.addFontSize,
                name: 'addFontSize',
                "aria-label": settings.translations.addFontSize,
                "aria-role": "button",
                html: '<span class="fa fa-text-height"></span>'
            }), // font color
            $btnImageUpload = $('<a />', {
                class: "richText-btn",
                title: settings.translations.addImage,
                name: 'addImage',
                "aria-label": settings.translations.addImage,
                "aria-role": "button",
                html: '<span class="fa fa-image"></span>'
            }), // image
            $btnVideoEmbed = $('<a />', {
                class: "richText-btn",
                title: settings.translations.addVideo,
                name: 'addVideo',
                "aria-label": settings.translations.addVideo,
                "aria-role": "button",
                html: '<span class="fa fa-video-camera fa-video"></span>'
            }), // video
            $btnFileUpload = $('<a />', {
                class: "richText-btn",
                title: settings.translations.addFile,
                name: 'addFile',
                "aria-label": settings.translations.addFile,
                "aria-role": "button",
                html: '<span class="fa fa-file-text-o far fa-file-alt"></span>'
            }), // file
            $btnURLs = $('<a />', {
                class: "richText-btn",
                title: settings.translations.addURL,
                name: 'addURL',
                "aria-label": settings.translations.addURL,
                "aria-role": "button",
                html: '<span class="fa fa-link"></span>'
            }), // urls/links
            $btnTable = $('<a />', {
                class: "richText-btn",
                title: settings.translations.addTable,
                name: 'addTable',
                "aria-label": settings.translations.addTable,
                "aria-role": "button",
                html: '<span class="fa fa-table"></span>'
            }), // table
            $btnRemoveStyles = $('<a />', {
                class: "richText-btn",
                "data-command": "removeFormat",
                title: settings.translations.removeStyles,
                name: 'removeStyles',
                "aria-label": settings.translations.removeStyles,
                "aria-role": "button",
                html: '<span class="fa fa-recycle"></span>'
            }), // clean up styles
            $btnCode = $('<a />', {
                class: "richText-btn",
                "data-command": "toggleCode",
                title: settings.translations.code,
                name: 'code',
                "aria-label": settings.translations.code,
                "aria-role": "button",
                html: '<span class="fa fa-code"></span>'
            }),
            $btnSave = $('<a />', {
                class: "save-btn",
                "data-command": "toggleSave",
                title: settings.translations.save,
                name: 'save',
                "aria-label": settings.translations.save,
                "aria-role": "button",
                html: '<span class="fa fa-save"></span>'
            }); // code


        /* prepare toolbar dropdowns */
        const $dropdownOuter = $('<div />', {class: "richText-dropdown-outer"});
        const $dropdownClose = $('<span />', {
            class: "richText-dropdown-close",
            html: '<span class="richText-close-title"><span class="fa fa-times"></span></span>'
        });
        $dropdownClose.find('.richText-close-title').attr('title', settings.translations.close);
        $dropdownOuter.prepend($dropdownClose.clone());
        const $dropdownList = $('<ul />', {class: "richText-dropdown"}), // dropdown lists
            $dropdownBox = $('<div />', {class: "richText-dropdown"}), // dropdown boxes / custom dropdowns
            $form = $('<div />', {class: "richText-form"}), // symbolic form
            $formItem = $('<div />', {class: 'richText-form-item'}), // form item
            $formLabel = $('<label />'), // form label
            $formInput = $('<input />', {type: "text"}), //form input field
            $formInputFile = $('<input />', {type: "file"}), // form file input field
            $formInputSelect = $('<select />'),
            $formButton = $('<button />', {text: settings.translations.add, class: "btn", type: "button"}); // button

        /* internal settings */
        let savedSelection; // caret position/selection
        const editorID = "richText-" + Math.random().toString(36).substring(7);
        let ignoreSave = false, $resizeImage = null;

        /* prepare editor history */
        const history = [];
        history[editorID] = [];
        const historyPosition = [];
        historyPosition[editorID] = 0;

        /* list dropdown for titles */
        const $titles = $dropdownList.clone();
        $titles.append($('<li />', {html: $('<a />').attr({'data-command': 'formatBlock', 'data-option': 'h1'}).text(settings.translations.title + ' #1').prop('outerHTML')}));
        $titles.append($('<li />', {html: $('<a />').attr({'data-command': 'formatBlock', 'data-option': 'h2'}).text(settings.translations.title + ' #2').prop('outerHTML')}));
        $titles.append($('<li />', {html: $('<a />').attr({'data-command': 'formatBlock', 'data-option': 'h3'}).text(settings.translations.title + ' #3').prop('outerHTML')}));
        $titles.append($('<li />', {html: $('<a />').attr({'data-command': 'formatBlock', 'data-option': 'h4'}).text(settings.translations.title + ' #4').prop('outerHTML')}));
        $titles.append($('<li />', {html: $('<a />').attr('data-command', 'removeFormat').text(settings.translations.bodyText).prop('outerHTML')}));
        $btnHeading.append($dropdownOuter.clone().append($titles));

        /* list dropdown for fonts */
        const fonts = settings.fontList;
        const $fonts = $dropdownList.clone();
        for (let i = 0; i < fonts.length; i++) {
            const font = String(fonts[i]);
            if (!font || font.length > 100 || /[<>"'\\;\x00-\x1f]/.test(font)) continue;
            const $font = $('<a />').attr({'data-command': 'fontName', 'data-option': font}).text(font);
            $font.css('font-family', font);
            $fonts.append($('<li />').append($font));
        }
        $btnFont.append($dropdownOuter.clone().append($fonts));

        /* list dropdown for font sizes */
        const $fontSizes = $dropdownList.clone();
        if (settings.fontSizes && Array.isArray(settings.fontSizes)) {
            // custom font sizes
            for (let i = 0; i < settings.fontSizes.length; i++) {
                if (typeof settings.fontSizes[i] !== 'number' || settings.fontSizes[i] < 1 || settings.fontSizes[i] > 100) {
                    console.warn('Invalid font size: ' + settings.fontSizes[i]);
                    continue;
                }
                const $size = $('<a />').attr({'data-command':'fontSize', 'data-option': settings.fontSizes[i]}).css('font-size', settings.fontSizes[i] + 'px').text(settings.translations.text + ' ' + settings.fontSizes[i] + 'px');
                $fontSizes.append($('<li />').append($size));
            }
        } else {
            for (let fontSize = 24; fontSize >= 12; fontSize -= 2) {
                const $size = $('<a />').attr({'data-command':'fontSize', 'data-option': fontSize}).css('font-size', fontSize + 'px').text(settings.translations.text + ' ' + fontSize + 'px');
                $fontSizes.append($('<li />').append($size));
            }
        }

        $btnFontSize.append($dropdownOuter.clone().append($fontSizes));

        /* font colors */
        const $fontColors = $dropdownList.clone();
        $fontColors.html(loadColors("forecolor"));
        $btnFontColor.append($dropdownOuter.clone().append($fontColors));

        /* background colors */
        const $backgroundColors = $dropdownList.clone();
        $backgroundColors.html(loadColors("hiliteColor"));
        $btnBackgroundColor.append($dropdownOuter.clone().append($backgroundColors));

        /* box dropdown for links */
        const $linksDropdown = $dropdownBox.clone();
        const $linksForm = $form.clone().attr("id", "richText-URL").attr("data-editor", editorID);
        $linksForm.append(
            $formItem.clone()
                .append($formLabel.clone().text(settings.translations.url).attr("for", "url"))
                .append($formInput.clone().attr("id", "url"))
        );
        $linksForm.append(
            $formItem.clone()
                .append($formLabel.clone().text(settings.translations.text).attr("for", "urlText"))
                .append($formInput.clone().attr("id", "urlText"))
        );
        $linksForm.append(
            $formItem.clone()
                .append($formLabel.clone().text(settings.translations.openIn).attr("for", "openIn"))
                .append(
                    $formInputSelect
                        .clone().attr("id", "openIn")
                        .append($("<option />", {value: '_self', text: settings.translations.sameTab}))
                        .append($("<option />", {value: '_blank', text: settings.translations.newTab}))
                )
        );
        $linksForm.append($formItem.clone().append($formButton.clone()));
        $linksDropdown.append($linksForm);
        $btnURLs.append($dropdownOuter.clone().append($linksDropdown));

        /* box dropdown for video embedding */
        const $videoDropdown = $dropdownBox.clone();
        const $videoForm = $form.clone().attr("id", "richText-Video").attr("data-editor", editorID);
        $videoForm.append(
            $formItem.clone()
                .append($formLabel.clone().text(settings.translations.url).attr("for", "videoURL"))
                .append($formInput.clone().attr("id", "videoURL"))
        );
        $videoForm.append(
            $formItem.clone()
                .append($formLabel.clone().text(settings.translations.size).attr("for", "size"))
                .append(
                    $formInputSelect
                        .clone().attr("id", "size")
                        .append($("<option />", {value: 'responsive', text: settings.translations.responsive}))
                        .append($("<option />", {value: '640x360', text: '640x360'}))
                        .append($("<option />", {value: '560x315', text: '560x315'}))
                        .append($("<option />", {value: '480x270', text: '480x270'}))
                        .append($("<option />", {value: '320x180', text: '320x180'}))
                )
        );
        $videoForm.append($formItem.clone().append($formButton.clone()));
        $videoDropdown.append($videoForm);
        $btnVideoEmbed.append($dropdownOuter.clone().append($videoDropdown));

        /* box dropdown for image upload/image selection */
        const $imageDropdown = $dropdownBox.clone();
        const $imageForm = $form.clone().attr("id", "richText-Image").attr("data-editor", editorID);

        if (settings.imageHTML
            && ($(settings.imageHTML).find('#imageURL').length > 0 || $(settings.imageHTML).attr("id") === "imageURL")) {
            // custom image form
            $imageForm.html(settings.imageHTML);
        } else {
            // default image form
            $imageForm.append(
                $formItem.clone()
                    .append($formLabel.clone().text(settings.translations.imageURL).attr("for", "imageURL"))
                    .append($formInput.clone().attr("id", "imageURL"))
            );
            $imageForm.append(
                $formItem.clone()
                    .append($formLabel.clone().text(settings.translations.altText).attr("for", "altText"))
                    .append($formInput.clone().attr("id", "altText"))
            );
            $imageForm.append(
                $formItem.clone()
                    .append($formLabel.clone().text(settings.translations.align).attr("for", "align"))
                    .append(
                        $formInputSelect
                            .clone().attr("id", "align")
                            .append($("<option />", {value: 'left', text: settings.translations.left}))
                            .append($("<option />", {value: 'center', text: settings.translations.center}))
                            .append($("<option />", {value: 'right', text: settings.translations.right}))
                    )
            );
        }
        $imageForm.append($formItem.clone().append($formButton.clone()));
        $imageDropdown.append($imageForm);
        $btnImageUpload.append($dropdownOuter.clone().append($imageDropdown));

        /* box dropdown for file upload/file selection */
        const $fileDropdown = $dropdownBox.clone();
        const $fileForm = $form.clone().attr("id", "richText-File").attr("data-editor", editorID);

        if (settings.fileHTML
            && ($(settings.fileHTML).find('#fileURL').length > 0 || $(settings.fileHTML).attr("id") === "fileURL")) {
            // custom file form
            $fileForm.html(settings.fileHTML);
        } else {
            // default file form
            $fileForm.append(
                $formItem.clone()
                    .append($formLabel.clone().text(settings.translations.fileURL).attr("for", "fileURL"))
                    .append($formInput.clone().attr("id", "fileURL"))
            );
            $fileForm.append(
                $formItem.clone()
                    .append($formLabel.clone().text(settings.translations.linkText).attr("for", "fileText"))
                    .append($formInput.clone().attr("id", "fileText"))
            );
        }
        $fileForm.append($formItem.clone().append($formButton.clone()));
        $fileDropdown.append($fileForm);
        $btnFileUpload.append($dropdownOuter.clone().append($fileDropdown));

        /* box dropdown for tables */
        const $tableDropdown = $dropdownBox.clone();
        const $tableForm = $form.clone().attr("id", "richText-Table").attr("data-editor", editorID);
        $tableForm.append(
            $formItem.clone()
                .append($formLabel.clone().text(settings.translations.rows).attr("for", "tableRows"))
                .append($formInput.clone().attr("id", "tableRows").attr("type", "number"))
        );
        $tableForm.append(
            $formItem.clone()
                .append($formLabel.clone().text(settings.translations.columns).attr("for", "tableColumns"))
                .append($formInput.clone().attr("id", "tableColumns").attr("type", "number"))
        );
        $tableForm.append($formItem.clone().append($formButton.clone()));
        $tableDropdown.append($tableForm);
        $btnTable.append($dropdownOuter.clone().append($tableDropdown));


        /* initialize editor */
        function init() {
            let value, attributes, attributes_html = '';

            if (settings.useParagraph !== false) {
                // set default tag when pressing ENTER to <p> instead of <div>
                document.execCommand("DefaultParagraphSeparator", false, 'p');
            }


            // Rebuild input via DOM APIs: original string concatenation allowed
            // attribute and HTML injection when converting input/div to textarea.
            if ($inputElement.prop('tagName') !== 'TEXTAREA') {
                value = $inputElement.val() || $inputElement.html() || '';
                const textarea = document.createElement('textarea');
                $.each($inputElement.prop('attributes'), function () {
                    if (this.name && !/^on/i.test(this.name) && this.name !== 'data-richtext') {
                        textarea.setAttribute(this.name, this.value);
                    }
                });
                textarea.value = sanitizeRichTextHtml(value);
                $inputElement.replaceWith(textarea);
                $inputElement = $(textarea).addClass('richText-initial');
            }
            $inputElement.val(sanitizeRichTextHtml($inputElement.val()));

            $editor = $('<div />', {class: "richText"});
            const $toolbar = $('<div />', {class: "richText-toolbar"});
            const $editorView = $('<div />', {class: "richText-editor", id: editorID, contenteditable: !settings.preview});

            // Handle rich HTML paste/drop before the browser can create active nodes.
            $editorView[0].addEventListener('paste', function (event) {
                const clipboard = event.clipboardData;
                if (!clipboard) return;
                let html = clipboard.getData('text/html');
                if (!html) return; // Browser inserts plain text as text, not markup.
                event.preventDefault();
                pasteHTMLAtCaret(html);
                updateTextarea();
                doSave(editorID);
            }, true);
            $editorView[0].addEventListener('drop', function (event) {
                const transfer = event.dataTransfer;
                if (!transfer) return;
                let html = transfer.getData('text/html');
                if (!html) return;
                event.preventDefault();
                let range = document.caretRangeFromPoint ?
                    document.caretRangeFromPoint(event.clientX, event.clientY) : null;
                if (!range && document.caretPositionFromPoint) {
                    const caret = document.caretPositionFromPoint(event.clientX, event.clientY);
                    if (caret) {
                        range = document.createRange();
                        range.setStart(caret.offsetNode, caret.offset);
                        range.collapse(true);
                    }
                }
                if (range && $editorView[0].contains(range.startContainer)) {
                    let selection = window.getSelection();
                    selection.removeAllRanges();
                    selection.addRange(range);
                }
                pasteHTMLAtCaret(html);
                updateTextarea();
                doSave(editorID);
            }, true);
            // Prevent raw code-view HTML from being submitted by a normal form.
            const form = $inputElement.closest('form')[0];
            if (form) {
                form.addEventListener('submit', function () {
                    const $initial = $editorView.siblings('.richText-initial');
                    $initial.val(sanitizeRichTextHtml($initial.val()));
                }, true);
            }

            $editorView.on('clear', () => {
                let $editor = $('#' + editorID);
                $editor.siblings('.richText-initial').val('<div><br></div>')
                $editor.html($editor.siblings('.richText-initial').val());
            });

            $editorView.on('setContent', (event, content) => {
                let $editor = $('#' + editorID);
                const clean = sanitizeRichTextHtml(content);
                $editor.siblings('.richText-initial').val(clean);
                $editor.html(clean);
            });

            $editorView.on('getContent', (event, callback) => {
                if (typeof callback !== 'function') {
                    return;
                }
                callback(sanitizeRichTextHtml($editorView.siblings('.richText-initial').val()));
            });

            $editorView.on('save', (event, callback) => {
                $editorView.trigger('change');
                if (typeof settings.saveCallback === 'function') {
                    settings.saveCallback($editor, 'save', getEditorContent(editorID));
                }
            });

            $editorView.on('pasteAtCaret', (event, content) => {
                let $editor = $('#' + editorID);
                if (!content || !content.length) {
                    return;
                }
                restoreSelection($editor.attr('id'));
                pasteHTMLAtCaret(content);
                updateTextarea();
            });

            $editorView.on('destroy', (event, options) => {
                const destroy = () => {
                    let $main = $editorView.parents('.richText');
                    $main.find('.richText-toolbar').remove();
                    $main.find('.richText-editor').remove();
                    const $textarea = $main.find('.richText-initial');
                    // The destroyed editor must never expose raw code-mode HTML.
                    $textarea.val(sanitizeRichTextHtml($textarea.val()));
                    $textarea
                        .unwrap('.richText')
                        .data('editor', 'richText')
                        .removeClass('richText-initial')
                        .show();
                    if (options && typeof options.callback === 'function') {
                        options.callback($textarea);
                    }
                }
                if (options && options.delay) {
                    setTimeout(() => {
                        destroy();
                    }, options.delay);
                    return;
                }
                destroy();
            });

            const tabindex = $inputElement.prop('tabindex');
            if (tabindex >= 0 && settings.useTabForNext === true) {
                $editorView.attr('tabindex', tabindex);
            }
            if (!settings.preview) {
                $toolbar.append($toolbarList);
            }
            if (settings.placeholder) {
                if (!$editorView.text().length) {
                    $editorView.attr('placeholder', settings.placeholder);
                    $editorView.on('focus', function () {
                        $editorView.removeAttr('placeholder');
                    });

                    $editorView.on('focusout blur', function () {
                        if (this.hasAttribute('placeholder')) {
                            return;
                        }
                        if ($(this).text().length) {
                            return;
                        }
                        $(this).attr('placeholder', settings.placeholder);
                    });
                }
            }

            settings.$editor = $editor;
            settings.blurTriggered = false;
            settings.$editor.on('click', () => {
                // click within the editor => reset blur event
                settings.blurTriggered = false;
            });

            /* text formatting */
            if (settings.bold === true) {
                $toolbarList.append($toolbarElement.clone().append($btnBold));
            }
            if (settings.italic === true) {
                $toolbarList.append($toolbarElement.clone().append($btnItalic));
            }
            if (settings.underline === true) {
                $toolbarList.append($toolbarElement.clone().append($btnUnderline));
            }

            /* align */
            if (settings.leftAlign === true) {
                $toolbarList.append($toolbarElement.clone().append($btnLeftAlign));
            }
            if (settings.centerAlign === true) {
                $toolbarList.append($toolbarElement.clone().append($btnCenterAlign));
            }
            if (settings.rightAlign === true) {
                $toolbarList.append($toolbarElement.clone().append($btnRightAlign));
            }
            if (settings.justify === true) {
                $toolbarList.append($toolbarElement.clone().append($btnJustify));
            }

            /* lists */
            if (settings.ol === true) {
                $toolbarList.append($toolbarElement.clone().append($btnOL));
            }
            if (settings.ul === true) {
                $toolbarList.append($toolbarElement.clone().append($btnUL));
            }

            /* fonts */
            if (settings.fonts === true && settings.fontList.length > 0) {
                $toolbarList.append($toolbarElement.clone().append($btnFont));
            }
            if (settings.fontSize === true) {
                $toolbarList.append($toolbarElement.clone().append($btnFontSize));
            }

            /* heading */
            if (settings.heading === true) {
                $toolbarList.append($toolbarElement.clone().append($btnHeading));
            }

            /* font colors */
            if (settings.fontColor === true) {
                $toolbarList.append($toolbarElement.clone().append($btnFontColor));
            }

            /* background colors */
            if (settings.backgroundColor === true) {
                $toolbarList.append($toolbarElement.clone().append($btnBackgroundColor));
            }

            /* uploads */
            if (settings.imageUpload === true) {
                $toolbarList.append($toolbarElement.clone().append($btnImageUpload));
            }
            if (settings.fileUpload === true) {
                $toolbarList.append($toolbarElement.clone().append($btnFileUpload));
            }

            /* media */
            if (settings.videoEmbed === true) {
                $toolbarList.append($toolbarElement.clone().append($btnVideoEmbed));
            }

            /* urls */
            if (settings.urls === true) {
                $toolbarList.append($toolbarElement.clone().append($btnURLs));
            }

            if (settings.table === true) {
                $toolbarList.append($toolbarElement.clone().append($btnTable));
            }

            /* code */
            if (settings.removeStyles === true) {
                $toolbarList.append($toolbarElement.clone().append($btnRemoveStyles));
            }
            if (settings.code === true) {
                $toolbarList.append($toolbarElement.clone().append($btnCode));
            }
            if (settings.save === true) {
                $toolbarList.append($toolbarElement.clone().append($btnSave));
            }

            // set current textarea value to editor
            const cleanInitial = sanitizeRichTextHtml($inputElement.val());
            $inputElement.val(cleanInitial);
            $editorView.html(cleanInitial);
            $editorView.data('content-val', cleanInitial);

            $editor.append($toolbar);
            $editor.append($editorView);
            $editor.append($inputElement.clone().hide());
            $inputElement.replaceWith($editor);

            // append bottom toolbar
            $bottomToolbar = $('<div />', {class: 'richText-toolbar'});
            if (!settings.preview && settings.undoRedo) {
                $bottomToolbar.append($('<a />', {
                    class: 'richText-undo is-disabled',
                    html: '<span class="fa fa-undo"></span>',
                    title: settings.translations.undo,
                    name: 'undo',
                    "aria-label": settings.translations.undo,
                    "aria-role": "button"
                }));
                $bottomToolbar.append($('<a />', {
                    class: 'richText-redo is-disabled',
                    html: '<span class="fa fa-repeat fa-redo"></span>',
                    title: settings.translations.redo,
                    name: 'redo',
                    "aria-label": settings.translations.redo,
                    "aria-role": "button"
                }));
            }

            $bottomToolbar.append($('<a />', {
                class: 'richText-help',
                'aria-label': settings.translations.help,
                'aria-role': 'button',
                title: settings.translations.help,
                name: 'help',
                html: '<span class="fa fa-question-circle"></span>'
            }));
            $editor.append($bottomToolbar);

            let maxlength = settings.maxlength;
            if (!maxlength && $inputElement.attr("maxlength")) {
                maxlength = $inputElement.attr("maxlength");
            }
            if (maxlength > 0) {
                // display max length in editor toolbar
                $editor.data('maxlength', maxlength);
                $editor.children('.richText-toolbar').children('.richText-help').before($('<a />', {
                    class: 'richText-length',
                    text: '0/' + maxlength
                }));
                updateMaxLength($editor.find('.richText-editor').attr('id'));
            }
            if (settings.wordCount) {
                // display word count in editor toolbar
                $editor.children('.richText-toolbar').children('.richText-help').before($('<a />', {
                    class: 'richText-wordcount',
                    text: '0 ' + settings.translations.words
                }));
                updateWordCount($editor.find('.richText-editor').attr('id'));
            }

            if (settings.height && settings.height > 0) {
                // set custom editor height
                $editor.children(".richText-editor, .richText-initial").css({
                    'min-height': settings.height + 'px',
                    'height': settings.adaptiveHeight ? 'auto' : settings.height + 'px'
                });
            } else if (settings.heightPercentage && settings.heightPercentage > 0) {
                // set custom editor height in percentage
                const parentHeight = $editor.parent().innerHeight(); // get editor parent height
                let height = (settings.heightPercentage / 100) * parentHeight; // calculate pixel value from percentage
                height -= $toolbar.outerHeight() * 2; // remove toolbar size
                height -= parseInt($editor.css("margin-top")); // remove margins
                height -= parseInt($editor.css("margin-bottom")); // remove margins
                height -= parseInt($editor.find(".richText-editor").css("padding-top")); // remove paddings
                height -= parseInt($editor.find(".richText-editor").css("padding-bottom")); // remove paddings
                $editor.children(".richText-editor, .richText-initial").css({
                    'min-height': height + 'px',
                    'height': settings.adaptiveHeight ? 'auto' : height + 'px'
                });
            } else if (settings.adaptiveHeight) {
                $editor.children(".richText-editor, .richText-initial").css({
                    'height': 'auto'
                });
            }

            // add custom class
            if (settings.class) {
                $editor.addClass(settings.class);
            }
            if (settings.id) {
                $editor.attr("id", settings.id);
            }

            // fix the first line
            fixFirstLine();

            // save history
            history[editorID].push($editor.find("textarea").val());

            if (settings.callback && typeof settings.callback === 'function') {
                settings.callback($editor);
            }
        }

        // initialize editor
        init();


        /** EVENT HANDLERS */

        // Help popup
        settings.$editor.find('.richText-help').on('click', function () {
            let $editor = $(this).parents(".richText");
            if ($editor) {
                const $outer = $('<div />', {
                    class: 'richText-help-popup',
                    style: 'position:absolute;top:0;right:0;bottom:0;left:0;background-color: rgba(0,0,0,0.3);'
                });
                const $inner = $('<div />', {style: 'position:relative;margin:60px auto;padding:20px;background-color:#FAFAFA;width:70%;font-family:Calibri,Verdana,Helvetica,sans-serif;font-size:small;'});
                const $content = $('<div />').append($('<span />', {id:'closeHelp', style:'display:block;position:absolute;top:0;right:0;padding:10px;cursor:pointer;'}).attr('title', settings.translations.close).append('<span class="fa fa-times"></span>'));
                $content.append('<h3 style="margin:0;">RichText</h3>');
                $content.append('<hr><br>Powered by <a href="https://github.com/webfashionist/RichText" target="_blank">webfashionist/RichText</a> (Github) <br>License: <a href="https://github.com/webfashionist/RichText/blob/master/LICENSE" target="_blank">AGPL-3.0</a>');

                $outer.append($inner.append($content));
                $editor.append($outer);

                $outer.on("click", "#closeHelp", function () {
                    $(this).parents('.richText-help-popup').remove();
                });
            }
        });

        // undo / redo
        settings.$editor.find('.richText-undo, .richText-redo').on('click', function () {
            const $this = $(this);
            if ($this.hasClass("richText-undo") && !$this.hasClass("is-disabled")) {
                undo(settings.$editor);
            } else if ($this.hasClass("richText-redo") && !$this.hasClass("is-disabled")) {
                redo(settings.$editor);
            }
        });

        // Saving changes from editor to textarea
        settings.$editor.find('.richText-editor').on('input change blur keydown keyup', function (e) {
            if ((e.keyCode === 9 || e.keyCode === "9") && e.type === "keydown") {
                // tab through table cells or focus next element
                if (settings.useTabForNext === true) {
                    focusNextElement();
                    return false;
                }
                e.preventDefault();
                tabifyEditableTable(window, e);
                return false;
            }
            if (e.type === 'input' || e.type === 'change' || e.type === 'blur') {
                sanitizeContent($(this).attr('id'));
            }
            fixFirstLine();
            updateTextarea(e);
            doSave($(this).attr("id"));
            updateMaxLength($(this).attr('id'));
            updateWordCount($(this).attr('id'));
        });

        function sanitizeContent(editorID) {
            let $editor = $('#' + editorID);
            const current = $editor.html();
            const clean = sanitizeRichTextHtml(current);
            // Do not rebuild editor on every keystroke when markup is unchanged:
            // that would reset cursor and selection.
            if (clean !== current) {
                $editor.html(clean);
            }
        }

        // add context menu to several Node elements
        settings.$editor.find('.richText-editor').on('contextmenu', function (e) {

            const $list = $('<ul />', {'class': 'list-rightclick richText-list'});
            const $li = $('<li />');
            // remove Node selection
            $('.richText-editor').find('.richText-editNode').removeClass('richText-editNode');

            const $target = $(e.target);
            const $richText = $target.parents('.richText');
            const $toolbar = $richText.find('.richText-toolbar');

            const positionX = e.pageX - $richText.offset().left;
            const positionY = e.pageY - $richText.offset().top;

            $list.css({
                'top': positionY,
                'left': positionX
            });

            if ($target.prop("tagName") === "A") {
                // edit URL
                e.preventDefault();

                $list.append($li.clone().html('<span class="fa fa-link"></span>'));
                $target.parents('.richText').append($list);
                $list.find('.fa-link').on('click', function () {
                    $('.list-rightclick.richText-list').remove();
                    $target.addClass('richText-editNode');
                    const $popup = $toolbar.find('#richText-URL');
                    $popup.find('input#url').val($target.attr('href'));
                    $popup.find('input#urlText').val($target.text());
                    $popup.find('select#openIn').val($target.attr('target'));
                    $toolbar.find('.richText-btn').children('.fa-link').parents('li').addClass('is-selected');
                });

                return false;
            } else if ($target.prop("tagName") === "IMG") {
                // edit image
                e.preventDefault();

                $list.append($li.clone().html('<span class="fa fa-image"></span>'));
                $target.parents('.richText').append($list);
                $list.find('.fa-image').on('click', function () {
                    let align;
                    if ($target.parent('div').length > 0 && $target.parent('div').attr('style') === 'text-align:center;') {
                        align = 'center';
                    } else {
                        align = $target.attr('align');
                    }
                    $('.list-rightclick.richText-list').remove();
                    $target.addClass('richText-editNode');
                    const $popup = $toolbar.find('#richText-Image');
                    $popup.find('input#imageURL').val($target.attr('src'));
                    $popup.find('input#altText').val($target.attr('alt'));
                    $popup.find('select#align').val(align);
                    $toolbar.find('.richText-btn').children('.fa-image').parents('li').addClass('is-selected');
                });

                return false;
            }

        });

        // Saving changes from textarea to editor
        settings.$editor.find('.richText-initial').on('input change blur', function () {
            const editorID = $(this).siblings('.richText-editor').attr("id");
            updateEditor(editorID);
            doSave(editorID);
            updateMaxLength(editorID);
            updateWordCount(editorID);
        });

        // Save selection seperately (mainly needed for Safari)
        settings.$editor.find('.richText-editor').on('dblclick mouseup', function () {
            doSave($(this).attr('id'));
        });

        // embedding video
        settings.$editor.find('#richText-Video button.btn').on('click', function (event) {
            event.preventDefault();
            const $button = $(this);
            const $form = $button.parent('.richText-form-item').parent('.richText-form');
            if ($form.attr("data-editor") === editorID) {
                // only for the currently selected editor
                const url = $form.find('input#videoURL').val();
                let size = $form.find('select#size').val();

                if (!url) {
                    // no url set
                    $form.prepend($('<div />', {
                        style: 'color:red;display:none;',
                        class: 'form-item is-error',
                        text: settings.translations.pleaseEnterURL
                    }));
                    $form.children('.form-item.is-error').slideDown();
                    setTimeout(function () {
                        $form.children('.form-item.is-error').slideUp(function () {
                            $(this).remove();
                        });
                    }, 5000);
                } else {
                    // write html in editor
                    let html = '';
                    html = getVideoCode(url, size);
                    if (!html) {
                        $form.prepend($('<div />', {
                            style: 'color:red;display:none;',
                            class: 'form-item is-error',
                            text: settings.translations.videoURLnotSupported
                        }));
                        $form.children('.form-item.is-error').slideDown();
                        setTimeout(function () {
                            $form.children('.form-item.is-error').slideUp(function () {
                                $(this).remove();
                            });
                        }, 5000);
                    } else {
                        if (settings.useSingleQuotes === true) {

                        } else {

                        }
                        restoreSelection(editorID, true);
                        pasteHTMLAtCaret(html);
                        updateTextarea();
                        // reset input values
                        $form.find('input#videoURL').val('');
                        $('.richText-toolbar li.is-selected').removeClass("is-selected");
                    }
                }
            }
        });

        // Resize images
        $(document).on('mousedown', function (e) {
            const $target = $(e.target);
            if (!$target.hasClass('richText-list') && $target.parents('.richText-list').length === 0) {
                // remove context menu
                $('.richText-list.list-rightclick').remove();
                if (!$target.hasClass('richText-form') && $target.parents('.richText-form').length === 0) {
                    $('.richText-editNode').each(function () {
                        const $this = $(this);
                        $this.removeClass('richText-editNode');
                        if ($this.attr('class') === '') {
                            $this.removeAttr('class');
                        }
                    });
                }
            }
            if ($target.prop("tagName") === "IMG" && $target.parents("#" + editorID).length) {
                startX = e.pageX;
                startY = e.pageY;
                startW = $target.innerWidth();
                startH = $target.innerHeight();

                const left = $target.offset().left;
                const right = $target.offset().left + $target.innerWidth();
                const bottom = $target.offset().top + $target.innerHeight();
                const top = $target.offset().top;
                let resize = false;
                $target.css({'cursor': 'default'});

                if (startY <= bottom && startY >= bottom - 20 && startX >= right - 20 && startX <= right) {
                    // bottom right corner
                    $resizeImage = $target;
                    $resizeImage.css({'cursor': 'nwse-resize'});
                    resize = true;
                }

                if ((resize === true || $resizeImage) && !$resizeImage.data("width")) {
                    // set initial image size and prevent dragging image while resizing
                    $resizeImage.data("width", $target.parents("#" + editorID).innerWidth());
                    $resizeImage.data("height", $target.parents("#" + editorID).innerHeight() * 3);
                    e.preventDefault();
                } else if (resize === true || $resizeImage) {
                    // resizing active, prevent other events
                    e.preventDefault();
                } else {
                    // resizing disabled, allow dragging image
                    $resizeImage = null;
                }

            }
        });
        $(document)
            .mouseup(function () {
                if ($resizeImage) {
                    $resizeImage.css({'cursor': 'default'});
                }
                $resizeImage = null;
            })
            .mousemove(function (e) {
                if ($resizeImage !== null) {
                    const maxWidth = $resizeImage.data('width');
                    const currentWidth = $resizeImage.width();
                    const maxHeight = $resizeImage.data('height');
                    const currentHeight = $resizeImage.height();
                    if ((startW + e.pageX - startX) <= maxWidth && (startH + e.pageY - startY) <= maxHeight) {
                        // only resize if new size is smaller than the original image size
                        $resizeImage.innerWidth(startW + e.pageX - startX); // only resize width to adapt height proportionally
                        // $box.innerHeight(startH + e.pageY-startY);
                        updateTextarea();
                    } else if ((startW + e.pageX - startX) <= currentWidth && (startH + e.pageY - startY) <= currentHeight) {
                        // only resize if new size is smaller than the previous size
                        $resizeImage.innerWidth(startW + e.pageX - startX); // only resize width to adapt height proportionally
                        updateTextarea();
                    }
                }
            });

        // adding URL
        settings.$editor.find('#richText-URL button.btn').on('click', function (event) {
            event.preventDefault();
            const $button = $(this);
            const $form = $button.parent('.richText-form-item').parent('.richText-form');
            if ($form.attr("data-editor") === editorID) {
                // only for currently selected editor
                const enteredUrl = $form.find('input#url').val();
                const url = safeRichTextURL(enteredUrl, 'link');
                let text = $form.find('input#urlText').val();
                let target = $form.find('#openIn').val();

                // set default values
                if (!target) {
                    target = '_self';
                }
                if (!text) {
                    text = url;
                }
                if (!url) {
                    // no url set
                    $form.prepend($('<div />', {
                        style: 'color:red;display:none;',
                        class: 'form-item is-error',
                        text: settings.translations.pleaseEnterURL
                    }));
                    $form.children('.form-item.is-error').slideDown();
                    setTimeout(function () {
                        $form.children('.form-item.is-error').slideUp(function () {
                            $(this).remove();
                        });
                    }, 5000);
                } else {
                    // Build markup with DOM APIs so text and attributes are escaped.
                    target = (target === '_blank') ? '_blank' : '_self';
                    const $newLink = $('<a />').attr({'href': url, 'target': target}).text(text);
                    if (target === '_blank') $newLink.attr('rel', 'noopener noreferrer');
                    let html = $('<div />').append($newLink).html();
                    restoreSelection(editorID, false, true);

                    const $editNode = $('.richText-editNode');
                    if ($editNode.length > 0 && $editNode.prop("tagName") === "A") {
                        $editNode.attr("href", url);
                        $editNode.attr("target", target);
                        if (target === '_blank') $editNode.attr('rel', 'noopener noreferrer');
                        else $editNode.removeAttr('rel');
                        $editNode.text(text);
                        $editNode.removeClass('richText-editNode');
                        if ($editNode.attr('class') === '') {
                            $editNode.removeAttr('class');
                        }
                    } else {
                        pasteHTMLAtCaret(html);
                    }
                    // reset input values
                    $form.find('input#url').val('');
                    $form.find('input#urlText').val('');
                    $('.richText-toolbar li.is-selected').removeClass("is-selected");
                }
            }
        });

        // adding image
        settings.$editor.find('#richText-Image button.btn').on('click', function (event) {
            event.preventDefault();
            const $button = $(this);
            const $form = $button.parent('.richText-form-item').parent('.richText-form');
            if ($form.attr("data-editor") === editorID) {
                // only for currently selected editor
                const url = safeRichTextURL($form.find('#imageURL').val(), 'image');
                let align = $form.find('select#align').val();
                const alt = $form.find('#altText').val();

                // set default values
                if (!align) {
                    align = 'center';
                }
                if (!url) {
                    // no url set
                    $form.prepend($('<div />', {
                        style: 'color:red;display:none;',
                        class: 'form-item is-error',
                        text: settings.translations.pleaseSelectImage
                    }));
                    $form.children('.form-item.is-error').slideDown();
                    setTimeout(function () {
                        $form.children('.form-item.is-error').slideUp(function () {
                            $(this).remove();
                        });
                    }, 5000);
                } else {
                    align = ['left', 'center', 'right'].indexOf(align) !== -1 ? align : 'center';
                    const $image = $('<img />').attr('src', url).attr('alt', alt || '');
                    if (align !== 'center') $image.attr('align', align);
                    const $container = $('<div />');
                    if (align === 'center') {
                        $container.append($('<div />').css('text-align', 'center').append($image));
                    } else {
                        $container.append($image);
                    }
                    let html = $container.html();
                    restoreSelection(editorID, true);
                    const $editNode = $('.richText-editNode');
                    if ($editNode.length > 0 && $editNode.prop("tagName") === "IMG") {
                        $editNode.attr("src", url);
                        $editNode.attr("alt", alt ? alt : '');
                        if ($editNode.parent('div').length > 0 && $editNode.parent('div').attr('style') === 'text-align:center;' && align !== 'center') {
                            $editNode.unwrap('div');
                            $editNode.attr('align', align);
                        } else if (($editNode.parent('div').length === 0 || $editNode.parent('div').attr('style') !== 'text-align:center;') && align === 'center') {
                            $editNode.wrap('<div style="text-align:center;"></div>');
                            $editNode.removeAttr('align');
                        } else {
                            $editNode.attr('align', align);
                        }
                        $editNode.removeClass('richText-editNode');
                        if ($editNode.attr('class') === '') {
                            $editNode.removeAttr('class');
                        }
                    } else {
                        pasteHTMLAtCaret(html);
                    }
                    // reset input values
                    $form.find('input#imageURL').val('');
                    $('.richText-toolbar li.is-selected').removeClass("is-selected");
                }
            }
        });

        // adding file
        settings.$editor.find('#richText-File button.btn').on('click', function (event) {
            event.preventDefault();
            const $button = $(this);
            const $form = $button.parent('.richText-form-item').parent('.richText-form');
            if ($form.attr("data-editor") === editorID) {
                // only for currently selected editor
                const url = safeRichTextURL($form.find('#fileURL').val(), 'link');
                let text = $form.find('#fileText').val();

                // set default values
                if (!text) {
                    text = url;
                }
                if (!url) {
                    // no url set
                    $form.prepend($('<div />', {
                        style: 'color:red;display:none;',
                        class: 'form-item is-error',
                        text: settings.translations.pleaseSelectFile
                    }));
                    $form.children('.form-item.is-error').slideDown();
                    setTimeout(function () {
                        $form.children('.form-item.is-error').slideUp(function () {
                            $(this).remove();
                        });
                    }, 5000);
                } else {
                    let html = $('<div />').append(
                        $('<a />').attr({'href': url, 'target': '_blank', 'rel': 'noopener noreferrer'}).text(text)
                    ).html();
                    restoreSelection(editorID, true);
                    pasteHTMLAtCaret(html);
                    // reset input values
                    $form.find('input#fileURL').val('');
                    $form.find('input#fileText').val('');
                    $('.richText-toolbar li.is-selected').removeClass("is-selected");
                }
            }
        });


        // adding table
        settings.$editor.find('#richText-Table button.btn').on('click', function (event) {
            event.preventDefault();
            const $button = $(this);
            const $form = $button.parent('.richText-form-item').parent('.richText-form');
            if ($form.attr("data-editor") === editorID) {
                // only for currently selected editor
                let rows = $form.find('input#tableRows').val();
                let columns = $form.find('input#tableColumns').val();

                // set default values
                if (!rows || rows <= 0) {
                    rows = 2;
                }
                if (!columns || columns <= 0) {
                    columns = 2;
                }

                rows = Math.max(1, Math.min(100, parseInt(rows, 10) || 2));
                columns = Math.max(1, Math.min(100, parseInt(columns, 10) || 2));
                if (rows * columns > 1000) columns = Math.max(1, Math.floor(1000 / rows));
                // generate table
                let html = '';
                if (settings.useSingleQuotes === true) {
                    html = "<table class='table-1'><tbody>";
                } else {
                    html = '<table class="table-1"><tbody>';
                }
                for (let i = 1; i <= rows; i++) {
                    // start new row
                    html += '<tr>';
                    for (let n = 1; n <= columns; n++) {
                        // start new column in row
                        html += '<td> </td>';
                    }
                    html += '</tr>';
                }
                html += '</tbody></table>';

                // write html in editor
                restoreSelection(editorID, true);
                pasteHTMLAtCaret(html);
                // reset input values
                $form.find('input#tableColumns').val('');
                $form.find('input#tableRows').val('');
                $('.richText-toolbar li.is-selected').removeClass("is-selected");
            }
        });

        // opening / closing toolbar dropdown
        $(document).on("click", function (event) {
            const $clickedElement = $(event.target);

            if ($clickedElement.parents('.richText-toolbar').length === 0) {
                // element not in toolbar
                // ignore
            } else if ($clickedElement.hasClass("richText-dropdown-outer")) {
                // closing dropdown by clicking inside the editor
                $clickedElement.parent('a').parent('li').removeClass("is-selected");
            } else if ($clickedElement.find(".richText").length > 0) {
                // closing dropdown by clicking outside of the editor
                $('.richText-toolbar li').removeClass("is-selected");
            } else if ($clickedElement.parent().hasClass("richText-dropdown-close")) {
                // closing dropdown by clicking on the close button
                $('.richText-toolbar li').removeClass("is-selected");
            } else if ($clickedElement.hasClass("richText-btn") && $(event.target).children('.richText-dropdown-outer').length > 0) {
                // opening dropdown by clicking on toolbar button
                $clickedElement.parent('li').addClass("is-selected");

                if ($clickedElement.children('.fa,svg').hasClass("fa-link")) {
                    // put currently selected text in URL form to replace it
                    restoreSelection(editorID, false, true);
                    const selectedText = getSelectedText();
                    $clickedElement.find("input#urlText").val('');
                    $clickedElement.find("input#url").val('');
                    if (selectedText) {
                        $clickedElement.find("input#urlText").val(selectedText);
                    }
                } else if ($clickedElement.hasClass("fa-image")) {
                    // image
                }
            }
        });

        // Executing editor commands
        settings.$editor.find('.richText-toolbar a[data-command]').on('click', function (event) {
            const $button = $(this);
            const $toolbar = $button.closest('.richText-toolbar');
            let $editor = $toolbar.siblings('.richText-editor');
            let id = $editor.attr("id");
            if ($editor.length > 0 && id === editorID && (!$button.parent("li").attr('data-disable') || $button.parent("li").attr('data-disable') === "false")) {
                event.preventDefault();
                let command = $(this).data("command");

                if (command === 'toggleSave') {
                    $editor.trigger('change');
                    if (typeof settings.saveCallback === 'function') {
                        settings.saveCallback($editor, 'save', getEditorContent(editorID));
                    }
                } else if (command === "toggleCode") {
                    toggleCode($editor.attr("id"));
                } else {
                    let option = null;
                    if ($(this).data('option')) {
                        option = $(this).data('option').toString();
                        if (option.match(/^h[1-6]$/)) {
                            command = "heading";
                        }
                    }

                    formatText(command, option, id);
                    if (command === "removeFormat") {
                        // remove HTML/CSS formatting
                        $editor.find('*').each(function () {
                            // remove all, but very few, attributes from the nodes
                            const keepAttributes = [
                                "id", "class",
                                "name", "action", "method",
                                "src", "align", "alt", "title",
                                "style", "webkitallowfullscreen", "mozallowfullscreen", "allowfullscreen",
                                "width", "height", "frameborder"
                            ];
                            const element = $(this);
                            const attributes = $.map(this.attributes, function (item) {
                                return item.name;
                            });
                            $.each(attributes, function (i, item) {
                                if (keepAttributes.indexOf(item) < 0 && item.substr(0, 5) !== 'data-') {
                                    element.removeAttr(item);
                                }
                            });
                            if (element.prop('tagName') === "A") {
                                // remove empty URL tags
                                element.replaceWith(function () {
                                    return $('<span />', {html: $(this).html()});
                                });
                            }
                        });
                        formatText('formatBlock', 'div', id);
                    }
                    // clean up empty tags, which can be created while replacing formatting or when copy-pasting from other tools
                    $editor.find('div:empty,p:empty,li:empty,h1:empty,h2:empty,h3:empty,h4:empty,h5:empty,h6:empty').remove();
                    $editor.find('h1,h2,h3,h4,h5,h6').unwrap('h1,h2,h3,h4,h5,h6,p');
                }
            }
            // close dropdown after click
            $button.parents('li.is-selected').removeClass('is-selected');
        });


        /** INTERNAL METHODS **/

        function focusNextElement () {
            // add all elements we want to include in our selection
            const focussableElements = 'a:not([disabled]):not(.richText-btn,.richText-undo,.richText-redo,.richText-help), button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([disabled]):not([tabindex="-1"])';
            if (document.activeElement) {
                const focussable = Array.prototype.filter.call(document.querySelectorAll(focussableElements),
                    function (element) {
                        // check for visibility while always include the current activeElement
                        return element.offsetWidth > 0 || element.offsetHeight > 0 || element === document.activeElement
                    });
                const index = focussable.indexOf(document.activeElement);
                if (index > -1) {
                    const nextElement = focussable[index + 1] || focussable[0];
                    nextElement.focus();
                }
            }
        }

        /**
         * Format text in editor
         * @param {string} command
         * @param {string|null} option
         * @param {string} editorID
         * @private
         */
        function formatText(command, option, editorID) {
            if (typeof option === "undefined") {
                option = null;
            }
            // Reject arbitrary commands (notably insertHTML) supplied via data-command.
            const allowedCommands = ['bold', 'italic', 'underline', 'justifyFull',
                'justifyLeft', 'justifyCenter', 'justifyRight', 'insertOrderedList',
                'insertUnorderedList', 'fontName', 'fontSize', 'forecolor',
                'hiliteColor', 'removeFormat', 'formatBlock', 'heading'];
            if (allowedCommands.indexOf(command) === -1) return;
            if (command === 'fontName' && settings.fontList.indexOf(option) === -1) return;
            if (command === 'fontSize' && (!/^[1-9][0-9]{0,2}$/.test(String(option)) || +option > 100)) return;
            if (command === 'heading' && !/^h[1-6]$/.test(String(option))) return;
            if (command === 'formatBlock' && !/^(?:div|p|h[1-6])$/.test(String(option))) return;
            if ((command === 'forecolor' || command === 'hiliteColor') &&
                (!/^[a-z0-9(),.#% -]{1,64}$/i.test(String(option)) ||
                    (window.CSS && window.CSS.supports && !window.CSS.supports('color', option)))) return;
            // restore selection from before clicking on any button
            doRestore(editorID);
            // Temporarily enable designMode so that
            // document.execCommand() will work
            // document.designMode = "ON";
            // Execute the command
            if (command === "heading" && getSelectedText()) {
                // IE workaround
                wrapTextNode(option, '<' + option + '>' + $('<div />').text(getSelectedText()).html() + '</' + option + '>');
            } else if (command === "fontSize" && parseInt(option) > 0) {
                let selection = getSelectedText();
                selection = $('<div />').text(selection || '').html().replace(/\r\n|\n\r|\r|\n/g, '<br>');
                let html = (settings.useSingleQuotes ? "<span style='font-size:" + option + "px;'>" + selection + "</span>" : '<span style="font-size:' + option + 'px;">' + selection + '</span>');
                wrapTextNode('span style="font-size:' + option + 'px;"', html);
            } else {
                document.execCommand(command, false, option);
            }
            // Disable designMode
            // document.designMode = "OFF";
        }

        /**
         * Get content of editor pseudo-element per id
         *
         * @param      string  editorId  The editor identifier
         * @return     string  Content of Editor element
         */
        function getEditorContent(editorId) {
            let $editor = $('#' + editorID);
            const content = $editor.html();
            // Keep browser-safe double-quote serialization; regex-based quote
            // conversion could break attribute values containing apostrophes.
            return sanitizeRichTextHtml(content);
        }
        /**
         * Update the textarea when updating the editor
         * @private
         */
        function updateTextarea(event) {
            let $editor = $('#' + editorID);
            const content = getEditorContent(editorID);
            if (content !== $editor.siblings('.richText-initial').val()) {
                $editor.siblings('.richText-initial').val(content);
            }
            // On blur editor - checking content and if it is changed, update content on control of form
            if (settings.saveOnBlur && event && event.type === 'blur') {
                settings.blurTriggered = true;
                // trigger updating content after saveOnBlur ns to save last action of editor
                setTimeout(() => {
                    // if blur event not triggered = noting to do  .....
                    if (!settings.blurTriggered) {
                        return;
                    }
                    const content = getEditorContent(editorID);
                    if ($editor.data('content-val') !== content) {
                        $editor.data('content-val', content);
                        $editor.trigger('change');
                        if (typeof settings.saveCallback === 'function') {
                            settings.saveCallback($editor, 'blur', content);
                        }
                    }
                }, settings.saveOnBlur);
            }
        }

        /**
         * Update the editor when updating the textarea
         * @private
         */
        function updateEditor(editorID) {
            let $editor = $('#' + editorID);
            const clean = sanitizeRichTextHtml($editor.siblings('.richText-initial').val());
            $editor.html(clean);
            // While code mode is visible, preserve the typed source for editing;
            // sanitize on the transition back to the visual editor / on submit.
            if (!$editor.siblings('.richText-initial').is(':visible')) {
                $editor.siblings('.richText-initial').val(clean);
            }
        }

        /**
         * Save caret position and selection
         * @return object
         **/
        function saveSelection(editorID) {
            let containerEl = document.getElementById(editorID);
            let range, start, end, type;
            if (window.getSelection && document.createRange) {
                let sel = window.getSelection && window.getSelection();
                if (sel && sel.rangeCount > 0 && $(sel.anchorNode).parents('#' + editorID).length > 0) {
                    range = window.getSelection().getRangeAt(0);
                    const preSelectionRange = range.cloneRange();
                    preSelectionRange.selectNodeContents(containerEl);
                    preSelectionRange.setEnd(range.startContainer, range.startOffset);

                    start = preSelectionRange.toString().length;
                    end = (start + range.toString().length);

                    type = (start === end ? 'caret' : 'selection');
                    anchor = sel.anchorNode; //(type === "caret" && sel.anchorNode.tagName ? sel.anchorNode : false);
                    start = (type === 'caret' && anchor !== false ? start : preSelectionRange.toString().length);
                    end = (type === 'caret' && anchor !== false ? end : (start + range.toString().length));

                    return {
                        start: start,
                        end: end,
                        type: type,
                        anchor: anchor,
                        editorID: editorID
                    }
                }
            }
            return (savedSelection ? savedSelection : {
                start: 0,
                end: 0
            });
        }


        /**
         * Restore selection
         **/
        function restoreSelection(editorID, media, url) {
            let containerEl = document.getElementById(editorID);
            let savedSel = savedSelection;
            if (!savedSel) {
                // fix selection if editor has not been focused
                savedSel = {
                    'start': 0,
                    'end': 0,
                    'type': 'caret',
                    'editorID': editorID,
                    'anchor': $('#' + editorID).children('div')[0]
                };
            } else if (!savedSel.editorID && editorID) {
                savedSel.editorID = editorID;
            }

            if (savedSel.editorID !== editorID) {
                return false;
            } else if (media === true) {
                containerEl = (savedSel.anchor ? savedSel.anchor : containerEl); // fix selection issue
            } else if (url === true) {
                if (savedSel.start === 0 && savedSel.end === 0) {
                    containerEl = (savedSel.anchor ? savedSel.anchor : containerEl); // fix selection issue
                }
            }

            if (window.getSelection && document.createRange) {
                let charIndex = 0, range = document.createRange();
                if (!range || !containerEl) {
                    window.getSelection().removeAllRanges();
                    return true;
                }
                range.setStart(containerEl, 0);
                range.collapse(true);
                let nodeStack = [containerEl], node, foundStart = false, stop = false;

                while (!stop && (node = nodeStack.pop())) {
                    if (node.nodeType === 3) {
                        const nextCharIndex = charIndex + node.length;
                        if (!foundStart && savedSel.start >= charIndex && savedSel.start <= nextCharIndex) {
                            range.setStart(node, savedSel.start - charIndex);
                            foundStart = true;
                        }
                        if (foundStart && savedSel.end >= charIndex && savedSel.end <= nextCharIndex) {
                            range.setEnd(node, savedSel.end - charIndex);
                            stop = true;
                        }
                        charIndex = nextCharIndex;
                    } else {
                        let i = node.childNodes.length;
                        while (i--) {
                            nodeStack.push(node.childNodes[i]);
                        }
                    }
                }
                let sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(range);
            }
        }

        /**
         * Enables tabbing/shift-tabbing between contentEditable table cells
         * @param {Window} win - Active window context.
         * @param {Event} e - jQuery Event object for the keydown that fired.
         */
        function tabifyEditableTable(win, e) {

            if (e.keyCode !== 9) {
                return false;
            }

            let sel;
            if (win.getSelection) {
                sel = win.getSelection();
                if (sel.rangeCount > 0) {

                    let textNode = null,
                        direction = null;

                    if (!e.shiftKey) {
                        direction = "next";
                        textNode = (sel.focusNode.nodeName === "TD")
                            ? (sel.focusNode.nextSibling != null)
                                ? sel.focusNode.nextSibling
                                : (sel.focusNode.parentNode.nextSibling != null)
                                    ? sel.focusNode.parentNode.nextSibling.childNodes[0]
                                    : null
                            : (sel.focusNode.parentNode.nextSibling != null)
                                ? sel.focusNode.parentNode.nextSibling
                                : (sel.focusNode.parentNode.parentNode.nextSibling != null)
                                    ? sel.focusNode.parentNode.parentNode.nextSibling.childNodes[0]
                                    : null;
                    } else {
                        direction = "previous";
                        textNode = (sel.focusNode.nodeName === "TD")
                            ? (sel.focusNode.previousSibling != null)
                                ? sel.focusNode.previousSibling
                                : (sel.focusNode.parentNode.previousSibling != null)
                                    ? sel.focusNode.parentNode.previousSibling.childNodes[sel.focusNode.parentNode.previousSibling.childNodes.length - 1]
                                    : null
                            : (sel.focusNode.parentNode.previousSibling != null)
                                ? sel.focusNode.parentNode.previousSibling
                                : (sel.focusNode.parentNode.parentNode.previousSibling != null)
                                    ? sel.focusNode.parentNode.parentNode.previousSibling.childNodes[sel.focusNode.parentNode.parentNode.previousSibling.childNodes.length - 1]
                                    : null;
                    }

                    if (textNode != null) {
                        sel.collapse(textNode, Math.min(textNode.length, sel.focusOffset + 1));
                        if (textNode.textContent != null) {
                            sel.selectAllChildren(textNode);
                        }
                        e.preventDefault();
                        return true;
                    } else if (textNode === null && direction === "next" && sel.focusNode.nodeName === "TD") {
                        // add new row on TAB if arrived at the end of the row
                        const $table = $(sel.focusNode).parents("table");
                        const cellsPerLine = $table.find("tr").first().children("td").length;
                        const $tr = $("<tr />");
                        const $td = $("<td />");
                        for (let i = 1; i <= cellsPerLine; i++) {
                            $tr.append($td.clone());
                        }
                        $table.append($tr);
                        // simulate tabing through table
                        tabifyEditableTable(window, {
                            keyCode: 9, shiftKey: false, preventDefault: function () {
                            }
                        });
                    }
                }
            }
            return false;
        }

        /**
         * Returns the text from the current selection
         * @private
         * @return {string|boolean}
         */
        function getSelectedText() {
            let range;
            if (window.getSelection) {  // all browsers, except IE before version 9
                range = window.getSelection();
                if (range.isCollapsed) {
                    return false;
                }
                return range.toString() ? range.toString() : range.focusNode.nodeValue;
            } else if (document.selection.createRange) { // Internet Explorer
                range = document.selection.createRange();
                return range.text;
            }
            return false;
        }

        /**
         * Save selection
         */
        function doSave(editorID) {
            const $textarea = $('.richText-editor#' + editorID).siblings('.richText-initial');
            addHistory(sanitizeRichTextHtml($textarea.val()), editorID);
            savedSelection = saveSelection(editorID);
        }

        function updateWordCount(editorID) {
            const $editorInner = $('.richText-editor#' + editorID);
            const $editor = $editorInner.parents('.richText');
            const $wordCount = $editor.find('.richText-wordcount');
            if (!$wordCount || $wordCount.length === 0) {
                return;
            }
            const content = $editor.find('.richText-editor').text().trim();
            const words = content.replace(/\s+/g, ' ').split(' ').filter(function (entry) {
                return entry.trim() !== '';
            }).length;
            $wordCount.html('<span>' + words + '</span> ' + $('<span />').text(settings.translations.words).html());
        }

        /**
         * @param editorID
         * @returns {boolean}
         */
        function updateMaxLength(editorID) {
            const $editorInner = $('.richText-editor#' + editorID);
            let $editor = $editorInner.parents('.richText');
            if (!$editor.data('maxlength')) {
                return true;
            }
            let color;
            const maxLength = parseInt($editor.data('maxlength'));
            const content = settings.maxlengthIncludeHTML ? $editorInner.html() : $editorInner.text();
            const percentage = (content.length / maxLength) * 100;
            if (percentage > 99) {
                color = 'red';
            } else if (percentage >= 90) {
                color = 'orange';
            } else {
                color = 'black';
            }

            $editor.find('.richText-length').html('<span class="' + color + '">' + content.length + '</span>/' + maxLength);

            if (content.length > maxLength) {
                // content too long
                $editor.find('.richText-editor').html(settings.maxlengthIncludeHTML ?
                    sanitizeRichTextHtml(truncateHTMLText(content, maxLength)) :
                    $('<div />').text(content.slice(0, Math.max(0, maxLength - 3)) + '...').html());
                updateTextarea();
                // undo($editor);
                return false;
            }
            return true;
        }

        function truncateHTMLText(content, approxNumChars) {
            const template = document.createElement('template');
            template.innerHTML = sanitizeRichTextHtml(content);
            const budget = Math.max(0, approxNumChars - 3);
            const walk = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);
            let remaining = budget, node, removable = [];
            while ((node = walk.nextNode())) {
                if (remaining <= 0) removable.push(node);
                else if (node.nodeValue.length > remaining) {
                    node.nodeValue = node.nodeValue.slice(0, remaining);
                    remaining = 0;
                } else remaining -= node.nodeValue.length;
            }
            removable.forEach(function (item) { item.remove(); });
            template.content.appendChild(document.createTextNode('...'));
            return template.innerHTML;
        }

        /**
         * Add to history
         * @param val Editor content
         * @param id Editor ID
         */
        function addHistory(val, id) {
            if (!history[id]) {
                return false;
            }
            if (history[id].length - 1 > historyPosition[id]) {
                history[id].length = historyPosition[id] + 1;
            }

            if (history[id][history[id].length - 1] !== val) {
                history[id].push(val);
            }

            historyPosition[id] = history[id].length - 1;
            setHistoryButtons(id);
        }

        function setHistoryButtons(id) {
            if (historyPosition[id] <= 0) {
                $editor.find(".richText-undo").addClass("is-disabled");
            } else {
                $editor.find(".richText-undo").removeClass("is-disabled");
            }

            if (historyPosition[id] >= history[id].length - 1 || history[id].length === 0) {
                $editor.find(".richText-redo").addClass("is-disabled");
            } else {
                $editor.find(".richText-redo").removeClass("is-disabled");
            }
        }

        /**
         * Undo
         * @param $editor
         */
        function undo($editor) {
            let id = $editor.children('.richText-editor').attr('id');
            historyPosition[id]--;
            if (!historyPosition[id] && historyPosition[id] !== 0) {
                return false;
            }
            let value = sanitizeRichTextHtml(history[id][historyPosition[id]]);
            $editor.find('textarea').val(value);
            $editor.find('.richText-editor').html(value);
            setHistoryButtons(id);
        }

        /**
         * Undo
         * @param $editor
         */
        function redo($editor) {
            let id = $editor.children('.richText-editor').attr('id');
            historyPosition[id]++;
            if (!historyPosition[id] && historyPosition[id] !== 0) {
                return false;
            }
            let value = sanitizeRichTextHtml(history[id][historyPosition[id]]);
            $editor.find('textarea').val(value);
            $editor.find('.richText-editor').html(value);
            setHistoryButtons(id);
        }

        /**
         * Restore selection
         */
        function doRestore(id) {
            if (savedSelection) {
                restoreSelection((id ? id : savedSelection.editorID));
            }
        }

        function wrapTextNode(tag, html) {
            if (window.getSelection) {
                // IE9 and non-IE
                sel = window.getSelection();
                if (sel.focusNode.nodeType === 3) {
                    let textNode = sel.focusNode;
                    // Remove font-size from ancestor spans before wrapping, so changing the font size
                    // of already-formatted text does not leave nested spans with different font-sizes
                    // (which render as extra spacing between lines).
                    if (tag.indexOf('font-size') !== -1) {
                        // Only strip an existing inline font-size when it is applied solely to the focused text node.
                        // Otherwise we risk removing formatting from sibling content that is not being changed.
                        const $fontSizeSpan = $(textNode).parents('span').filter(function() {
                            return this.style && this.style.fontSize;
                        }).first();

                        if ($fontSizeSpan.length && $fontSizeSpan[0].childNodes.length === 1 && $fontSizeSpan[0].firstChild === textNode) {
                            $fontSizeSpan[0].style.removeProperty('font-size');
                            const styleAttr = $fontSizeSpan[0].getAttribute('style');
                            if (!styleAttr || styleAttr.trim() === '') {
                                $fontSizeSpan[0].removeAttribute('style');
                            }
                        }
                    }
                    $(textNode).wrap('<' + tag + ' />');
                }

                return;
            }
            pasteHTMLAtCaret(html);
        }

        /**
         * Paste HTML at caret position
         * @param {string} html HTML code
         * @private
         */
        function pasteHTMLAtCaret(html) {
            html = sanitizeRichTextHtml(html);
            // add HTML code for Internet Explorer
            let sel, range;
            if (window.getSelection) {
                // IE9 and non-IE
                sel = window.getSelection();
                if (sel.getRangeAt && sel.rangeCount) {
                    range = sel.getRangeAt(0);
                    // Never insert into a selection outside the current editor.
                    const editorNode = document.getElementById(editorID);
                    if (!editorNode.contains(range.commonAncestorContainer)) {
                        range = document.createRange();
                        range.selectNodeContents(editorNode);
                        range.collapse(false);
                    }
                    range.deleteContents();

                    // Range.createContextualFragment() would be useful here but is
                    // only relatively recently standardized and is not supported in
                    // some browsers (IE9, for one)
                    const el = document.createElement("div");
                    el.innerHTML = html;
                    let frag = document.createDocumentFragment(), node, lastNode;
                    while ((node = el.firstChild)) {
                        lastNode = frag.appendChild(node);
                    }
                    range.insertNode(frag);

                    // Preserve the selection
                    if (lastNode) {
                        range = range.cloneRange();
                        range.setStartAfter(lastNode);
                        range.collapse(true);
                        sel.removeAllRanges();
                        sel.addRange(range);
                    }
                }
            } else if (document.selection && document.selection.type !== "Control") {
                // IE < 9
                document.selection.createRange().pasteHTML(html);
            }
        }


        /**
         * Load colors for font or background
         * @param {string} command Command
         * @returns {string}
         * @private
         */
        function loadColors(command) {
            let colors = {};
            colors['#FFFFFF'] = settings.translations.white;
            colors['#000000'] = settings.translations.black;
            colors['#7F6000'] = settings.translations.brown;
            colors['#938953'] = settings.translations.beige;
            colors['#1F497D'] = settings.translations.darkBlue;
            colors['blue'] = settings.translations.blue;
            colors['#4F81BD'] = settings.translations.lightBlue;
            colors['#953734'] = settings.translations.darkRed;
            colors['red'] = settings.translations.red;
            colors['#4F6128'] = settings.translations.darkGreen;
            colors['green'] = settings.translations.green;
            colors['#3F3151'] = settings.translations.purple;
            colors['#31859B'] = settings.translations.darkTurquois;
            colors['#4BACC6'] = settings.translations.turquois;
            colors['#E36C09'] = settings.translations.darkOrange;
            colors['#F79646'] = settings.translations.orange;
            colors['#FFFF00'] = settings.translations.yellow;
            if (settings.colors && Object.keys(settings.colors).length) colors = settings.colors;
            const $wrapper = $('<div />');
            Object.keys(colors).forEach(function (color) {
                if (window.CSS && window.CSS.supports && !window.CSS.supports('color', color)) return;
                if (!/^[a-z0-9(),.#% -]{1,64}$/i.test(color)) return;
                const label = String(colors[color]);
                const $link = $('<a />').attr({
                    'data-command': command, 'data-option': color,
                    'title': label, 'aria-label': label, 'name': 'color-' + label
                }).css('text-align', 'left');
                $link.append($('<span />').addClass('box-color').css('background-color', color));
                $wrapper.append($('<li />').addClass('inline').append($link));
            });
            return $wrapper.html();
        }

        /**
         * Toggle (show/hide) code or editor
         * @private
         */
        function toggleCode(editorID) {
            doRestore(editorID);
            if ($editor.find('.richText-editor').is(":visible")) {
                // show code
                $editor.find('.richText-initial').show();
                $editor.find('.richText-editor').hide();
                // disable non working buttons
                $('.richText-toolbar').find('.richText-btn').each(function () {
                    if ($(this).children('.fa-code').length === 0) {
                        $(this).parent('li').attr("data-disable", "true");
                    }
                });
                convertCaretPosition(editorID, savedSelection);
            } else {
                // show editor
                const cleanCode = sanitizeRichTextHtml($editor.find('.richText-initial').val());
                $editor.find('.richText-initial').val(cleanCode);
                $editor.find('.richText-editor').html(cleanCode);
                $editor.find('.richText-initial').hide();
                $editor.find('.richText-editor').show();
                convertCaretPosition(editorID, savedSelection, true);
                // enable all buttons again
                $('.richText-toolbar').find('li').removeAttr("data-disable");
            }
        }


        /**
         * Convert caret position from editor to code view (or in reverse)
         * @param {string} editorID
         * @param {object} selection
         * @param {boolean} reverse
         **/
        function convertCaretPosition(editorID, selection, reverse) {
            let $editor = $('#' + editorID);
            const $textarea = $editor.siblings(".richText-initial");

            const code = $textarea.val();
            if (!selection || !code) {
                return {start: 0, end: 0};
            }

            if (reverse === true) {
                savedSelection = {start: $editor.text().length, end: $editor.text().length, editorID: editorID};
                restoreSelection(editorID);
                return true;
            }
            selection.node = $textarea[0];
            const states = {
                start: false,
                end: false,
                tag: false,
                isTag: false,
                tagsCount: 0,
                isHighlight: (selection.start !== selection.end)
            };
            for (let i = 0; i < code.length; i++) {
                if (code[i] === "<") {
                    // HTML tag starts
                    states.isTag = true;
                    states.tag = false;
                    states.tagsCount++;
                } else if (states.isTag === true && code[i] !== ">") {
                    states.tagsCount++;
                } else if (states.isTag === true && code[i] === ">") {
                    states.isTag = false;
                    states.tag = true;
                    states.tagsCount++;
                } else if (states.tag === true) {
                    states.tag = false;
                }

                if (!reverse) {
                    if ((selection.start + states.tagsCount) <= i && states.isHighlight && !states.isTag && !states.tag && !states.start) {
                        selection.start = i;
                        states.start = true;
                    } else if ((selection.start + states.tagsCount) <= i + 1 && !states.isHighlight && !states.isTag && !states.tag && !states.start) {
                        selection.start = i + 1;
                        states.start = true;
                    }
                    if ((selection.end + states.tagsCount) <= i + 1 && !states.isTag && !states.tag && !states.end) {
                        selection.end = i + 1;
                        states.end = true;
                    }
                }

            }
            createSelection(selection.node, selection.start, selection.end);
            return selection;
        }

        /**
         * Create selection on a node element
         * @param {Node} field
         * @param {int} start
         * @param {int} end
         **/
        function createSelection(field, start, end) {
            if (field.createTextRange) {
                const selRange = field.createTextRange();
                selRange.collapse(true);
                selRange.moveStart('character', start);
                selRange.moveEnd('character', end);
                selRange.select();
                field.focus();
            } else if (field.setSelectionRange) {
                field.focus();
                field.setSelectionRange(start, end);
            } else if (typeof field.selectionStart != 'undefined') {
                field.selectionStart = start;
                field.selectionEnd = end;
                field.focus();
            }
        }


        /**
         * Get video embed code from URL
         * @param {string} url Video URL
         * @param {string|string[]} size Size in the form of widthxheight
         * @return {string|boolean}
         * @private
         **/
        function getVideoCode(url, size) {
            const video = getVideoID(url);
            let responsive = false, success = false;

            if (!video) {
                // video URL isn't supported
                return false;
            }

            if (!size) {
                size = "640x360";
                size = size.split("x");
            } else if (size !== "responsive") {
                size = size.split("x");
            } else {
                responsive = true;
                size = "640x360";
                size = size.split("x");
            }

            if (!/^\d{1,4}$/.test(String(size[0])) || !/^\d{1,4}$/.test(String(size[1])) ||
                Number(size[0]) < 1 || Number(size[0]) > 4096 || Number(size[1]) < 1 || Number(size[1]) > 4096) return false;
            let html = '<br><br>';
            if (responsive === true) {
                html += '<div class="videoEmbed" style="position:relative;height:0;padding-bottom:56.25%">';
            }
            const allowfullscreen = 'webkitallowfullscreen mozallowfullscreen allowfullscreen';

            if (video.platform === "YouTube") {
                const youtubeDomain = (settings.youtubeCookies ? 'www.youtube.com' : 'www.youtube-nocookie.com');
                html += '<iframe src="https://' + youtubeDomain + '/embed/' + video.id + '?ecver=2" width="' + size[0] + '" height="' + size[1] + '" frameborder="0"' + (responsive === true ? ' style="position:absolute;width:100%;height:100%;left:0"' : '') + ' ' + allowfullscreen + '></iframe>';
                success = true;
            } else if (video.platform === "Vimeo") {
                html += '<iframe src="https://player.vimeo.com/video/' + video.id + '" width="' + size[0] + '" height="' + size[1] + '" frameborder="0"' + (responsive === true ? ' style="position:absolute;width:100%;height:100%;left:0"' : '') + ' ' + allowfullscreen + '></iframe>';
                success = true;
            } else if (video.platform === "Facebook") {
                html += '<iframe src="https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(video.url) + '&amp;show_text=0&amp;width=' + size[0] + '" width="' + size[0] + '" height="' + size[1] + '" style="' + (responsive === true ? 'position:absolute;width:100%;height:100%;left:0;border:none;overflow:hidden"' : 'border:none;overflow:hidden') + '" scrolling="no" frameborder="0" allowTransparency="true" ' + allowfullscreen + '></iframe>';
                success = true;
            } else if (video.platform === "Dailymotion") {
                html += '<iframe frameborder="0" width="' + size[0] + '" height="' + size[1] + '" src="https://www.dailymotion.com/embed/video/' + video.id + '"' + (responsive === true ? ' style="position:absolute;width:100%;height:100%;left:0"' : '') + ' ' + allowfullscreen + '></iframe>';
                success = true;
            }

            if (responsive === true) {
                html += '</div>';
            }
            html += '<br><br>';

            if (success) {
                return html;
            }
            return false;
        }

        /**
         * Returns the unique video ID
         * @param {string} url
         * return {object|boolean}
         **/
        function getVideoID(url) {
            if (typeof url !== 'string') return false;
            let supplied = url.trim();
            if (!supplied || /[\x00-\x1f\x7f<>"'`]/.test(supplied)) return false;
            if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(supplied)) supplied = 'https://' + supplied;
            let u;
            try { u = new URL(supplied); } catch (_) { return false; }
            if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
            let host = u.hostname.toLowerCase(), path = u.pathname, id = null, platform = null;
            if (host === 'youtu.be' || host === 'www.youtu.be') {
                id = path.match(/^\/([A-Za-z0-9_-]{11})\/?$/);
                platform = 'YouTube';
            } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].indexOf(host) !== -1) {
                id = path === '/watch' ? [null, u.searchParams.get('v')] :
                    path.match(/^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})\/?$/);
                platform = 'YouTube';
            } else if (host === 'vimeo.com' || host === 'www.vimeo.com') {
                id = path.match(/^\/([0-9]+)\/?$/);
                platform = 'Vimeo';
            } else if (host === 'player.vimeo.com') {
                id = path.match(/^\/video\/([0-9]+)\/?$/);
                platform = 'Vimeo';
            } else if (['facebook.com', 'www.facebook.com', 'm.facebook.com'].indexOf(host) !== -1) {
                id = path.match(/^\/.+\/videos\/([0-9]+)\/?$/);
                platform = 'Facebook';
            } else if (host === 'dailymotion.com' || host === 'www.dailymotion.com') {
                id = path.match(/^\/video\/([A-Za-z0-9]+)(?:_[^/]*)?\/?$/);
                platform = 'Dailymotion';
            } else if (host === 'dai.ly') {
                id = path.match(/^\/([A-Za-z0-9]+)\/?$/);
                platform = 'Dailymotion';
            }
            if (!id || !id[1]) return false;
            if (platform === 'YouTube' && !/^[A-Za-z0-9_-]{11}$/.test(id[1])) return false;
            return {platform: platform, id: id[1], url: u.href};
        }

        /**
         * Fix the first line as by default the first line has no tag container
         */
        function fixFirstLine() {
            const $editable = $editor && $editor.find('.richText-editor');
            const html = $editable && $editable.html();
            // Chromium may leave a lone <br> after deleting the last character.
            // Normalize the *empty* editor before the next character is typed
            // and explicitly place the selection in the newly created block.
            if ($editable && (!html || /^<br\s*\/?>$/i.test(html))) {
                const editorElement = $editable[0];
                const selection = window.getSelection();
                const restoreCaret = document.activeElement === editorElement &&
                    selection && selection.rangeCount &&
                    editorElement.contains(selection.anchorNode);
                const block = document.createElement(settings.useParagraph !== false ? 'p' : 'div');
                block.appendChild(document.createElement('br'));
                editorElement.replaceChildren(block);
                if (restoreCaret) {
                    const range = document.createRange();
                    range.selectNodeContents(block);
                    range.collapse(true);
                    selection.removeAllRanges();
                    selection.addRange(range);
                }
            } else {
                // replace tags to force <div> or <p> tags and fix issues
                if (settings.useParagraph !== false) {
                    $editor.find(".richText-editor").find('div:not(.videoEmbed)').replaceWith(function () {
                        return $('<p />', {html: $(this).html()});
                    });
                } else {
                    $editor.find(".richText-editor").find('p').replaceWith(function () {
                        return $('<div />', {html: $(this).html()});
                    });
                }
            }

            const content = $editor.find(".richText-editor").html();
            if (content.trim().substring(0, 1) !== '<') {
                // fix first line without tag container
                $editor.find(".richText-editor").html(sanitizeRichTextHtml('<div>' + content + '</div>'));
            }
            updateTextarea();
        }

        return $(this);
    };

}(jQuery));
