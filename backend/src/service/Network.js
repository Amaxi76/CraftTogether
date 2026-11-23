export default class Network {

    constructor(connection) {
        this.connection = connection
    }

    async getVisNetwork() {
        const resources = await this.getResources()
        const combinaisons = await this.getCombinaisons()
        const graph = this.getNetwork(resources, combinaisons)

        return {
            nodes: this.getVisNodes(graph),
            edges: this.getVisEdges(graph),
        }
    }

    getVisNodes(graph) {
        const nodes = []
    
        for (const label in graph.degrees) {
            const isBasic = graph.counts.in[label] === 0

            nodes.push({
                id: graph.ids[label],
                label,
                value: graph.degrees[label],
                color: isBasic ? "#f72585" : "#4cc9f0",
                stats: `${label} : ` + [
                    `${graph.counts.in[label]} entrantes`,
                    `${graph.counts.out[label]} sortantes`,
                    `${graph.counts.rec[label]} récursives`,
                ].join(" · "),
                title: [
                    label,
                    `${graph.counts.in[label]} entrantes`,
                    `${graph.counts.out[label]} sortantes`,
                    `${graph.counts.rec[label]} récursives`,
                ].join("\n"),
            })
        }
        return nodes
    }

    getVisEdges(graph) {
        const edges = []
        
        for (const edge in graph.edges) {
            const recipes = graph.edges[edge]
            const [resource, result] = edge.split(":")

            edges.push({
                from: graph.ids[resource],
                to: graph.ids[result],
                title: recipes.sort().join("\n")
            })
        }
        return edges
    }

    getNetwork(resources, combinaisons) {
        return {
            ids: this.getIds(resources),
            edges: this.getEdges(combinaisons),
            degrees: this.getDegrees(resources, combinaisons),
            results: resources,
            counts: this.getCounts(resources, combinaisons),
        }
    }

    getIds(resources) {
        const ids = {}

        resources.forEach((resource, index) => {
            ids[resource] = index
        })
        return ids
    }

    getEdges(combinaisons) {
        const edges = []

        for (const combinaison of combinaisons) {
            const { 
                resource1_name: resource1,
                resource2_name: resource2,
                result_name: result,
            } = combinaison
            const label = `${resource1} + ${resource1} → ${result}`
            const edge1 = `${resource1}:${result}`
            const edge2 = `${resource2}:${result}`

            if (edges[edge1] === undefined) edges[edge1] = []
            if (edges[edge2] === undefined) edges[edge2] = []

            if (!edges[edge1].includes(label)) {
                edges[edge1].push(label)
            }
            if (!edges[edge2].includes(label)) {
                edges[edge2].push(label)
            }
        }
        return edges
    }

    getDegrees(resources, combinaisons) {
        const degrees = {}

        for (const resource of resources) {
            degrees[resource] = 0
        }
        for (const combinaison of combinaisons) {
            degrees[combinaison.resource1_name]++
            degrees[combinaison.resource2_name]++
            degrees[combinaison.result_name]++
        }
        return degrees
    }

    getCounts(resources, combinaisons) {
        const counts = { in: {}, out: {}, rec: {} }

        for (const resource of resources) {
            counts.in[resource] = 0
            counts.out[resource] = 0
            counts.rec[resource] = 0
        }

        for (const combinaison of combinaisons) {
            const { 
                resource1_name: resource1,
                resource2_name: resource2,
                result_name: result,
            } = combinaison
            const ingredients = [resource1, resource2]

            if (ingredients.includes(result)) {
                counts.rec[result]++
                ingredients.splice(ingredients.indexOf(result), 1)
            } else {
                counts.in[result]++
            }
            for (const ingredient of ingredients) {
                counts.out[ingredient]++
            }
        }
        return counts
    }

    async getResources() {
        return new Promise((resolve, reject) => {
            this.connection.all(
                "SELECT name FROM resource ORDER BY name",
                (err, data) => err ? reject(err) : resolve(data)
            )
        }).then((data) => data.map((resource) => resource.name))
    }

    async getCombinaisons() {
        return new Promise((resolve, reject) => {
            this.connection.all(
                "SELECT * FROM joined_combinaison",
                (err, data) => err ? reject(err) : resolve(data)
            )
        })
    }
}
