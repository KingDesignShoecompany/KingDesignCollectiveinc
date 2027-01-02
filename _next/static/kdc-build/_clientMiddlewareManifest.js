self.__MIDDLEWARE_MATCHERS = [
  {
    "regexp": "^\\/KingDesignCollectiveinc(?:\\/(_next\\/data\\/[^/]{1,}))?\\/game-design(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/game-design"
  },
  {
    "regexp": "^\\/KingDesignCollectiveinc(?:\\/(_next\\/data\\/[^/]{1,}))?\\/aura-champions(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/aura-champions"
  }
];self.__MIDDLEWARE_MATCHERS_CB && self.__MIDDLEWARE_MATCHERS_CB()