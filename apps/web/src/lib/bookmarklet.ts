import { MAX_ICON_ADDRESS_LENGTH } from "@schnellbuch/backend/icon";

export function bookmarkletHref(siteUrl: string) {
  const addUrl = new URL("/add", siteUrl).href;
  const icon = `(document.querySelector('link[rel~="icon"]:not([media*="dark"])')?.href??"")`;
  const script = `const icon=${icon};window.open(${JSON.stringify(addUrl)}+"?url="+encodeURIComponent(location.href)+"&title="+encodeURIComponent(document.title)+(icon&&icon.length<=${MAX_ICON_ADDRESS_LENGTH}?"&icon="+encodeURIComponent(icon):""),"schnellbuch","width=420,height=320")`;
  return `javascript:(()=>{${script}})()`;
}
