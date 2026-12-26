module.exports = function cssTextLoader(source) {
  const css = String(source)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s*\n\s*/g, " ")
    .replace(/<\/style/gi, "<\\/style");
  return `export default ${JSON.stringify(css)};`;
};
