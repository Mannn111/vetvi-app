'use strict'

const VetviSync = (() => {
  const empty = () => ({maps: [], folders: []})
  const same = (left, right) => JSON.stringify(left) === JSON.stringify(right)
  const id = () => crypto.randomUUID()
  const byId = snapshot => new Map(snapshot.maps.map(map => [map.id, map]))

  function conflictCopy(map, makeId) {
    const suffix = ' (копия с устройства)'
    const nodes = structuredClone(map.nodes)
    nodes[0].t = nodes[0].t.slice(0, 160 - suffix.length) + suffix
    return {...map, id: makeId(), nodes}
  }

  function merge(base, local, remote, makeId = id) {
    const original = byId(base)
    const here = byId(local)
    const there = byId(remote)
    const merged = []
    const copies = new Map()
    for (const mapId of new Set([...here.keys(), ...there.keys()])) {
      const previous = original.get(mapId)
      const current = here.get(mapId)
      const incoming = there.get(mapId)
      if (same(current, incoming) || same(incoming, previous)) {
        if (current) merged.push(current)
      } else if (same(current, previous)) {
        if (incoming) merged.push(incoming)
      } else if (current && incoming) {
        const nodeConflict = !same(current.nodes, incoming.nodes) &&
          !same(current.nodes, previous?.nodes) && !same(incoming.nodes, previous?.nodes)
        const folderConflict = current.folder !== incoming.folder &&
          current.folder !== previous?.folder && incoming.folder !== previous?.folder
        if (nodeConflict || folderConflict) {
          merged.push(incoming)
          const copy = conflictCopy(current, makeId)
          copies.set(mapId, copy.id)
          merged.push(copy)
        } else {
          merged.push({...incoming,
            nodes: same(current.nodes, previous?.nodes) ? incoming.nodes : current.nodes,
            folder: current.folder === previous?.folder ? incoming.folder : current.folder
          })
        }
      } else {
        // Keep edited material when another device deletes the same map.
        const surviving = current || incoming
        if (surviving) merged.push(surviving)
      }
    }
    const originalFolders = new Set(base.folders)
    const remoteFolders = new Set(remote.folders)
    const localFolders = new Set(local.folders)
    const folders = new Set([...local.folders, ...remote.folders].filter(folder =>
      !originalFolders.has(folder) || (localFolders.has(folder) && remoteFolders.has(folder))
    ))
    for (const map of merged) if (map.folder) folders.add(map.folder)
    return {snapshot: {maps: merged, folders: [...folders]}, copies}
  }

  return {empty, same, id, merge}
})()
