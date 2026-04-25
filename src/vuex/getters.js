function deduplicateById(list) {
  if (!list || !Array.isArray(list)) {
    return list
  }
  const seen = new Set()
  return list.filter(item => {
    if (item && item._id !== undefined) {
      if (seen.has(item._id)) {
        return false
      }
      seen.add(item._id)
    }
    return true
  })
}

const getters = {
  friend: (state) => {
    return state.data.friends.find(x => x._id === state.activeId)
  },
  group: (state) => {
    return state.groups.find(x => x._id === state.activeGroupId)
  },
  nowMessageList: (state) => {
    if (!state.messageList || !Array.isArray(state.messageList)) {
      return []
    }
    const uniqueList = deduplicateById(state.messageList)
    return uniqueList.map(item => {
      let friend = null
      if (state.data && state.data.friends && Array.isArray(state.data.friends)) {
        friend = state.data.friends.find(i => i._id === item._id)
      }
      return {
        ...item,
        list: Array.isArray(item.list) ? item.list.slice() : [],
        friend: friend ? { ...friend } : {}
      }
    })
  },
  nowGroupMessageList: (state) => {
    if (!state.groupMessageList || !Array.isArray(state.groupMessageList)) {
      return []
    }
    const uniqueList = deduplicateById(state.groupMessageList)
    return uniqueList.map(item => {
      let group = null
      if (state.groups && Array.isArray(state.groups)) {
        group = state.groups.find(i => i._id === item._id)
      }
      return {
        ...item,
        list: Array.isArray(item.list) ? item.list.slice() : [],
        group: group ? { ...group } : {}
      }
    })
  }
}

export default getters
