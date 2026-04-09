import { http } from "./http";

const SUPABASE_URL = "https://inxwiieyhdnbrupkvugd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_mP09lx4c-wfdCQnh3M40sA_svUwxcYR";

// 注册
export const signUp = (email, password) => {
  return http({
    url: `${SUPABASE_URL}/auth/v1/signup`,
    method: "POST",
    header: {
      apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
    },
    data: { email, password },
  });
};

// 登录
export const signIn = (email, password) => {
  return http({
    url: `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
    method: "POST",
    header: {
      apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
    },
    data: { email, password },
  });
};

// 获取用户资料（需要已登录 token）
export const getProfile = (userId) => {
  const token = uni.getStorageSync("token");
  return http({
    url: `${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}`,
    method: "GET",
    header: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
    },
  }).then((res) => res[0]);
};

// 创建用户资料（需要已登录 token）
export const createProfile = (userId, name, role) => {
  const token = uni.getStorageSync("token");
  return http({
    url: `${SUPABASE_URL}/rest/v1/profiles`,
    method: "POST",
    header: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    data: { id: userId, name, role },
  });
};
