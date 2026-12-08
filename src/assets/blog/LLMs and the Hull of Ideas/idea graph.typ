#set page(width: auto, height: auto, margin: 0em)

#import "@preview/cetz:0.5.2": canvas, draw

#let state = int(sys.inputs.at("state", default: "0"))
#let offwhite = color.hsl(0deg, 0, 88%)
#let hull-stroke = (paint: color.hsl(8deg, 75%, 58%), thickness: 2pt)
// How far an outline sits outside the nodes it encloses, in inches.
#let gap = 0.35

// Positions in inches. A–H are the outer points, clockwise from the top.
#let nodes = (
    A: (-0.35, 2),
    B: (1.3, 1.85),
    C: (2.25, 0.2),
    D: (2.35, -2.15),
    E: (-0.05, -2.2),
    F: (-1.4, -1.8),
    G: (-2.7, -0.55),
    H: (-1.9, 1.1),
    I: (-0.45, 0.6),
    J: (-0.9, -0.65),
    K: (1.45, -1.1),
    L: (0.3, -0.15),
)
#let edges = "AH AI AL BI BK BC CL DK EJ EL FG FJ FK GJ GL HJ HL JK KL".split()

// Where the edges `first` and `second` cross.
#let crossing(first, second) = {
    let ((x1, y1), (x2, y2)) = first.clusters().map(name => nodes.at(name))
    let ((x3, y3), (x4, y4)) = second.clusters().map(name => nodes.at(name))
    let t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / ((x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4))
    (x1 + t * (x2 - x1), y1 + t * (y2 - y1))
}

// A closed outline `gap` outside a clockwise path. Each stop on the path is a node,
// or four letters naming two edges for the point where they cross.
#let hull(stops) = {
    let path = stops
        .split()
        .map(stop => {
            if stop.len() == 1 { nodes.at(stop) } else { crossing(stop.slice(0, 2), stop.slice(2)) }
        })
    // The outward direction from the side that leaves point i.
    let outward(i) = {
        let ((x1, y1), (x2, y2)) = (path.at(i), path.at(calc.rem(i + 1, path.len())))
        calc.atan2(x2 - x1, y2 - y1) + 90deg
    }
    draw.merge-path(close: true, stroke: hull-stroke, {
        for (i, point) in path.enumerate() {
            let (from, to) = (outward(i - 1), outward(i))
            // Clockwise sweep between the two sides; rounded so that doubling back is exactly 180.
            let sweep = calc.round(calc.rem-euclid((from - to).deg(), 360), digits: 6)
            if sweep <= 180 {
                // An outward corner: curve around the point.
                draw.arc(point, start: from, delta: -sweep * 1deg, radius: gap, anchor: "origin")
            } else {
                // An inward corner: where the two shifted sides meet, rounded over 0.15in.
                let half = (360 - sweep) / 2 * 1deg
                let corner = (rel: (from + half, gap / calc.cos(half)), to: point)
                draw.bezier((rel: (from + 90deg, 0.15), to: corner), (rel: (to - 90deg, 0.15), to: corner), corner)
            }
        }
    })
}

// Padding is half the outermost stroke's width, so that stroke ends exactly at the page edge.
#canvas(
    length: 1in,
    padding: if state == 0 { 0.5pt } else { hull-stroke.thickness / 2 },
    {
        import draw: *
        set-style(stroke: offwhite)

        for (name, position) in nodes { circle(position, radius: 0.15, name: name) }
        for edge in edges { line(edge.first(), edge.last()) }

        // The concave hull traces the outermost edges, so it runs out to D and back.
        if state == 1 { hull("A ALBI B C BKCL K D K ELFK E EJFK F G GLHJ H") }
        if state == 2 { hull("A B C D E F G H") }
        // A border where the canvas ends with either hull drawn.
        if state == 3 { rect-around(..nodes.values(), padding: gap, stroke: hull-stroke) }
    },
)
