export type Env = {
  Bindings: {
    DB: D1Database
    WX_APPID: string
    WX_SECRET: string
    JWT_SECRET: string
  }
  Variables: {
    openid: string
  }
}
