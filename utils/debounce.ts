export const debounce = (fn: () => void, ms: number) => {
    let id: number | undefined;
    return () => {
        if (id) window.clearTimeout(id);
        id = window.setTimeout(fn, ms);
    };
};
