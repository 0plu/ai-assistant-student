// src/utils/http.js
const baseURL = "https://inxwiieyhdnbrupkvugd.supabase.co/rest/v1";
const SUPABASE_ANON_KEY = "sb_publishable_mP09lx4c-wfdCQnh3M40sA_svUwxcYR";

// 拦截器配置
const httpInterceptor = {
  invoke(options) {
    const token = uni.getStorageSync("token");
    // 1. 非 http 开头需拼接地址
    if (!options.url.startsWith("http")) {
      options.url = baseURL + options.url;
    }
    // 2. 请求超时
    options.timeout = 10000;
    // 3. 基础请求头
    options.header = {
      "source-client": "miniapp",
      apikey: SUPABASE_ANON_KEY,
      ...options.header,
    };
    if (token) {
      options.header.Authorization = `Bearer ${token}`;
    }
  },
};

uni.addInterceptor("request", httpInterceptor);
uni.addInterceptor("uploadFile", httpInterceptor);

export const http = (options, returnFullResponse = false) => {
  return new Promise((resolve, reject) => {
    uni.request({
      ...options,
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          if (returnFullResponse) {
            resolve(res);
          } else {
            resolve(res.data);
          }
        } else {
          // token 过期处理
          if (res.statusCode === 401) {
            uni.clearStorageSync();
            uni.reLaunch({ url: "/pages/login/login" });
          }
          uni.showToast({ icon: "none", title: "请求错误" });
          reject(res);
        }
      },
      fail(err) {
        uni.showToast({ title: "网络错误", icon: "none" });
        reject(err);
      },
    });
  });
};
