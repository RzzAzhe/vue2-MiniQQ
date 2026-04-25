const getters = {
  friend: (state) => {
    return state.data.friends.find(x => x._id === state.activeId)
  },
  nowMessageList: (state) => {
    if (!state.messageList || !Array.isArray(state.messageList)) {
      return []
    }
    return state.messageList.map(item => {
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
  }
}

export default getters
