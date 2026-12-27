import { compile } from "sass";

// Milligram 1.3 still uses @import.
export default () =>
  compile("src/_sass/main.scss", {
    style: "compressed",
    silenceDeprecations: ["import"],
  }).css;
