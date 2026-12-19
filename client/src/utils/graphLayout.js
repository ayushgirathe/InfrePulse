import dagre from "@dagrejs/dagre";

export const NODE_WIDTH = 220;
export const NODE_HEIGHT = 94;

export default function layoutGraph(nodes, edges) {
    const graph = new dagre.graphlib.Graph();

    graph.setDefaultEdgeLabel(() => ({}));

    graph.setGraph({
        rankdir: "LR",
        nodesep: 65,
        ranksep: 110,
        marginx: 40,
        marginy: 40
    });

    nodes.forEach(node => {
        graph.setNode(node.id, {
            width: NODE_WIDTH,
            height: NODE_HEIGHT
        });
    });

    const nodeIds = new Set(
        nodes.map(node => node.id)
    );

    edges.forEach(edge => {
        if (
            nodeIds.has(edge.source) &&
            nodeIds.has(edge.target)
        ) {
            graph.setEdge(
                edge.source,
                edge.target
            );
        }
    });

    dagre.layout(graph);

    return nodes.map(node => {
        const position = graph.node(node.id);

        return {
            ...node,

            position: {
                x: position.x - NODE_WIDTH / 2,
                y: position.y - NODE_HEIGHT / 2
            }
        };
    });
}