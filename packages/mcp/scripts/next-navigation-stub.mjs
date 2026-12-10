// Stand-in for next/navigation when the doc pages are rendered to text at build time.
export const useRouter = () => ({ push() {}, replace() {}, back() {}, prefetch() {} });
export const usePathname = () => '/';
export const useSearchParams = () => new URLSearchParams();
