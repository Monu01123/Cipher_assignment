import Editor from '@monaco-editor/react';
import styles from './SQLEditor.module.scss';

const SQL_OPTIONS = {
    minimap: { enabled: false },
    fontSize: 14,
    lineHeight: 22,
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
    fontLigatures: true,
    padding: { top: 16, bottom: 16 },
    scrollBeyondLastLine: false,
    automaticLayout: true,
    tabSize: 2,
    wordWrap: 'on',
    smoothScrolling: true,
    cursorBlinking: 'smooth',
    renderLineHighlight: 'line',
    bracketPairColorization: { enabled: true },
    suggest: { showKeywords: true },
};

export default function SQLEditor({ value, onChange, readOnly = false }) {
    return (
        <div className={styles.editor}>
            <div className={styles.editor__header}>
                <span className={styles.editor__dot} data-color="red" />
                <span className={styles.editor__dot} data-color="yellow" />
                <span className={styles.editor__dot} data-color="green" />
                <span className={styles.editor__label}>SQL Editor</span>
            </div>
            <div className={styles.editor__body}>
                <Editor
                    defaultLanguage="sql"
                    value={value}
                    onChange={onChange}
                    theme="vs-dark"
                    options={{ ...SQL_OPTIONS, readOnly }}
                    loading={
                        <div className={styles.editor__loading}>
                            <span>Loading editor…</span>
                        </div>
                    }
                />
            </div>
        </div>
    );
}
