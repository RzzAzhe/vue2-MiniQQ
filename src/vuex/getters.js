const getters = {
  friend: (state) => {
    return state.data.friends.find(x => x._id === state.activeId)
  },
  nowMessageList: (state) => {
    return state.messageList.map(item => {
      let friend = state.data.friends.find(i => i._id === item._id)
      return {
        ...item,
        friend: friend || {}
      }
    })
  }
}

export default getters
