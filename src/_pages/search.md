---
title: Search
description: Search the Then & Now project.
permalink: /search/
sitemap: false
---
<div id="search"></div>
<noscript>Search needs JavaScript. The <a href="/">home page</a> links to all three case studies.</noscript>
<script data-cfasync="false" src="/pagefind/pagefind-ui.js" defer></script>
<script data-cfasync="false">
  // Start the search box once its stylesheet is ready, so it never shows unstyled.
  addEventListener("DOMContentLoaded", () => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "/pagefind/pagefind-ui.css";
    css.onload = () => new PagefindUI({ element: "#search", showImages: false, autofocus: true });
    document.head.append(css);
  });
</script>
