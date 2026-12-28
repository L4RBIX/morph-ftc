# Phase III performance

Local standalone production builds on Apple M2, 16 GiB, Chrome 159.0.8154.113 using Metal. Baseline e5e6bc1 and final working tree, in that order. Power battery / battery. One-minute load averages at start 3.5 / 4.2.

scripts/perf.mjs fast uses a fresh profile, cold browser cache per page, 1440 × 900 CSS pixels and DPR 2. PHASE3=1 includes the last three scenes. Times in ms, encoded transfer in KiB. Ready is elapsed time until the first 3D viewer is ready. LCP is the largest contentful paint observed during sampling. Idle counts WebGL draw calls in 1.5 s. Motion samples four seconds of animation frames. FPS reflects browser frame callbacks, not GPU throughput. A dash means unavailable or inapplicable. Each cell shows before → after.

|Page|Ready|LCP|JS|Images|GLB|Median FPS|p95 frame|Draws/frame|Idle|
|---|---|---|---|---|---|---|---|---|---|
|home|877 → 839|904 → 868|582 → 594|196 → 196|1624 → 1624|60 → 60|16.8 → 16.8|85 → 85|0 → 0|
|robots|— → —|344 → 332|266 → 272|252 → 252|0 → 0|— → —|— → —|— → —|0 → 0|
|robot|895 → 883|72 → 88|582 → 588|248 → 248|1624 → 1624|60 → 60|16.7 → 16.7|92 → 92|0 → 0|
|mechanism|650 → 640|688 → 676|584 → 596|204 → 204|1624 → 1624|60 → 60|16.7 → 16.8|95 → 95|0 → 0|
|compare robots|744 → 697|784 → 732|585 → 591|431 → 431|3185 → 3185|60 → 60|16.8 → 16.7|245 → 245|0 → 0|
|compare principles|550 → 551|304 → 276|553 → 563|77 → 77|0 → 0|60 → 60|16.7 → 16.8|80 → 80|0 → 0|
|build|— → —|92 → 68|321 → 339|212 → 212|0 → 0|— → —|— → —|— → —|0 → 0|
|lab|— → —|1172 → 1180|260 → 266|0 → 0|0 → 0|— → —|— → —|— → —|0 → 0|
|sources|— → —|48 → 52|260 → 266|0 → 0|0 → 0|— → —|— → —|— → —|0 → 0|
|compliant|— → 603|— → 248|— → 564|— → 22|— → 0|— → 60|— → 16.8|— → 46|— → 0|
|continuous|— → 532|— → 252|— → 562|— → 22|— → 0|— → 60|— → 16.8|— → 115|— → 0|
|compare gaps|— → 685|— → 268|— → 565|— → 47|— → 0|— → 60|— → 16.8|— → 117|— → 0|

## Memory

scripts/memory.mjs with LOOPS=2, 1440 × 900 after forced garbage collection. Renderer and GPU are Chrome resident process sizes, not model allocations or physical GPU memory. These two passes cannot exclude a leak.

|Pass|Route|JS heap MiB|Renderer MiB|GPU process MiB|Canvases|
|---|---|---|---|---|---|
|1|/en/robots/enel-32717|9.8 → 9.8|366 → 367|126 → 127|1 → 1|
|1|/en/compare?q=robots&a=enel-32717&b=vespa-19705|13.3 → 13.9|388 → 392|143 → 144|2 → 2|
|1|/en/build|11.8 → 12.5|386 → 390|130 → 131|0 → 0|
|2|/en/robots/enel-32717|12.4 → 13|387 → 393|129 → 138|1 → 1|
|2|/en/compare?q=robots&a=enel-32717&b=vespa-19705|14.3 → 15|391 → 396|146 → 143|2 → 2|
|2|/en/build|12.3 → 13.1|389 → 394|133 → 130|0 → 0|

## Published geometry

From src/content/robots/facts.json. Packed geometry counts, unchanged across runs. Runtime visible triangle counts and teaching model triangle totals were not instrumented.

|Assembly|LOD|Bytes|Triangles|Packed draws|
|---|---|---|---|---|
|artemis-19705|std|1905944|154609|72|
|cicada-matrix-31678|std|1010844|98368|23|
|crabby-9384|std|2797236|280360|26|
|cypher-23511|std|2915076|236231|89|
|dino-buzz-27572|std|1089980|94963|31|
|enel-32717|std|2264160|177343|37|
|everybot-118|std|2195224|193375|43|
|kaboom-25153|std|1237340|120843|27|
|overturn-16095|std|2272384|154167|55|
|ri3d-19705|std|1979220|167132|52|
|sideswipe-24310|std|3252232|236261|79|
|vespa-19705|std|2157152|177290|68|

The viewer retains Meshopt compression, poster fallbacks, a four-entry parsed-model cache, shared geometry, selective fine LOD and GPU cleanup. Deferred fine requests now check whether the viewer is still mounted. A stale load failure cannot evict a newer request. One run per page provides no basis for a general speedup claim. Physical mobile GPU performance and thermals remain unmeasured.

The matched run preceded the last tablet annotation and Lab spacing changes. An isolated [Lab rerun](final-phase3/spacing-run.json) after adding shaft spacing transferred 266 KiB of scripts again and recorded 132 ms LCP. The large LCP variation between runs illustrates why these samples cannot establish a speedup.
