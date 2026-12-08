#set page(width: auto, height: auto, margin: 0em)
#set text(font: "DejaVu Sans Mono", size: 13pt)

#import "@preview/diagraph:0.3.6": raw-render

#raw-render(
  engine: "neato",
  math-mode: "text",
  ```dot
  graph {
    // `pos` units per inch; raise to shrink the hexagon.
    inputscale=0.8
    node [shape=circle, color="#e0e0e0", fontcolor="#e0e0e0", penwidth=1.5]
    edge [color="#e0e0e0"]

    // Unit hexagon; `!` pins each position.
    A [pos="0,1!"]
    B [pos="0.866,0.5!"]
    C [pos="0.866,-0.5!"]
    D [pos="0,-1!"]
    E [pos="-0.866,-0.5!"]
    F [pos="-0.866,0.5!"]

    A -- {B C D E F}
    B -- {C D E F}
    C -- {D E F}
    D -- {E F}
    E -- F
  }
  ```,
)
