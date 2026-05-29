import React,{createContext,useContext,useState,useEffect}from'react';
import{authAPI,usersAPI,authStorage}from'../services/api';
const AuthContext=createContext(null);
const normalizeUser=(data,profile={})=>({...data,...profile,profile_complete:data?.profile_complete||false,payment_status:data?.payment_status||'unpaid',payment_reject_reason:data?.payment_reject_reason||null,dosen_verification_status:data?.dosen_verification_status||'unverified',dosen_verification_reject_reason:data?.dosen_verification_reject_reason||null,narasumber_status:data?.narasumber_status||null,narasumber_reject_reason:data?.narasumber_reject_reason||null,restricted_to_certificates:Boolean(data?.restricted_to_certificates)});
export const AuthProvider=({children})=>{
  const[user,setUser]=useState(null);
  const[loading,setLoading]=useState(true);

  useEffect(()=>{
    const t=authStorage.getToken();
    if(t){
      authAPI.me().then(r=>setUser(normalizeUser(r.data))).catch(()=>authStorage.clearToken()).finally(()=>setLoading(false));
    }else{
      setLoading(false);
    }
  },[]);

  const login=async(email,password)=>{const{data}=await authAPI.login({email,password});authStorage.setToken(data.token,data.user.role!=='ADMIN');const user=normalizeUser(data.user);setUser(user);return user;};
  const logout=()=>{authStorage.clearToken();setUser(null);};
  const refreshUser=()=>authAPI.me().then(u=>{
    if(u.data?.restricted_to_certificates){setUser(normalizeUser(u.data));return;}
    return usersAPI.getProfile().then(p=>setUser(normalizeUser(u.data,p.data)));
  });
  return<AuthContext.Provider value={{user,loading,login,logout,setUser,refreshUser}}>{children}</AuthContext.Provider>;
};
export const useAuth=()=>useContext(AuthContext);
