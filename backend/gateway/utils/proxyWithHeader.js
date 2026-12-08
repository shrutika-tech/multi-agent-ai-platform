import proxy from "express-http-proxy"

export const proxyWithHeader = (serviceUrl) => {
    return proxy(serviceUrl, {
        proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
            if (srcReq.user) {
                proxyReqOpts.headers["x-user-id"] = srcReq.user.userId
                if (srcReq.user.guest) proxyReqOpts.headers["x-guest-user"] = "true"
            }
            return proxyReqOpts
        }
    })
}
