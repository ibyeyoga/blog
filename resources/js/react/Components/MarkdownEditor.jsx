import { useEffect, useRef } from 'react';
import { Crepe } from '@milkdown/crepe';
import { Milkdown, MilkdownProvider, useEditor } from '@milkdown/react';
import {
    getCombinedMilkdownPlugins,
    getCombinedDefaultCss,
} from '@akairos/milkdown-article-plugins';
import '@milkdown/crepe/theme/common/style.css';
import '@milkdown/crepe/theme/frame.css';
import '@milkdown/crepe/theme/frame-dark.css';

const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');

function EditorInner({ initialValue, onChange }) {
    const skipFirst = useRef(true);
    const crepeRef = useRef(null);

    useEffect(() => {
        const onThemeChange = (e) => crepeRef.current?.setTheme(e.matches ? 'frame-dark' : 'frame');
        darkMedia.addEventListener('change', onThemeChange);
        return () => darkMedia.removeEventListener('change', onThemeChange);
    }, []);

    useEditor((root) => {
        const crepe = new Crepe({
            root,
            defaultValue: initialValue,
            preserveSource: true,
            theme: darkMedia.matches ? 'frame-dark' : 'frame',
            featureConfigs: {
                [Crepe.Feature.Cursor]: { virtual: false },
            },
        });
        crepeRef.current = crepe;
        // create() 之前注册：含 callout 的解析、schema、视图、输入规则与 markdown 序列化
        crepe.editor.use(getCombinedMilkdownPlugins());
        crepe.on((listener) => {
            listener.markdownUpdated((_ctx, markdown) => {
                if (skipFirst.current) { skipFirst.current = false; return; }
                onChange(markdown);
            });
        });
        return crepe;
    }, []);
    return (
        <>
            <Milkdown />
            <style>{`
                ${getCombinedDefaultCss()}
                @media (prefers-color-scheme: dark) {
                    .milkdown .editor .wechat-callout[style] { background-color: rgba(255, 255, 255, .06) !important; }
                    .milkdown .editor .wechat-callout-header[style] { color: #c9d1d9 !important; }
                    .milkdown .editor .wechat-callout p { color: #e6edf3; }
                }
            `}</style>
        </>
    );
}

export default function MarkdownEditor({ value, onChange }) {
    return (
        <MilkdownProvider>
            <EditorInner initialValue={value} onChange={onChange} />
        </MilkdownProvider>
    );
}
