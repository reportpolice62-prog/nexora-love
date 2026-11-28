import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updateProfile, type User } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "./lib/firebase";
import { Heart, Sun, Moon, SlidersHorizontal, MapPin, Sparkles, ShieldCheck, Compass, Menu, X, ArrowRight, Check, LogOut, UserCircle } from "lucide-react";

type Person = { name:string; age:number; country:string; distance:string; bio:string; image:string; tags:string[] };
const people:Person[] = [
 {name:"Amara",age:26,country:"Lagos, Nigeria",distance:"Open to long distance",bio:"Book lover, beach sunsets and spontaneous weekend adventures. Looking for something genuine.",image:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop",tags:["Travel","Books","Foodie"]},
 {name:"Sofia",age:25,country:"Lisbon, Portugal",distance:"Open to long distance",bio:"Creative soul who finds joy in little things, good music and discovering new places.",image:"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&auto=format&fit=crop",tags:["Art","Music","Travel"]},
 {name:"Maya",age:28,country:"Toronto, Canada",distance:"Open to long distance",bio:"Kindness first. I love hiking trails, deep conversations and trying new recipes.",image:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900&auto=format&fit=crop",tags:["Nature","Cooking","Coffee"]},
 {name:"Zara",age:27,country:"Nairobi, Kenya",distance:"Open to long distance",bio:"Building a life full of laughter, purpose and beautiful memories. Say hello!",image:"https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=900&auto=format&fit=crop",tags:["Fitness","Culture","Movies"]}
];

type AuthMode = "login" | "register" | "reset";
export default function App(){
 const [dark,setDark]=useState(false),[liked,setLiked]=useState<string[]>([]),[active,setActive]=useState("Discover"),[mobile,setMobile]=useState(false),[showJoin,setShowJoin]=useState(false);
 const [user,setUser]=useState<User|null>(null),[authMode,setAuthMode]=useState<AuthMode>("register"),[busy,setBusy]=useState(false),[authError,setAuthError]=useState(""),[authMessage,setAuthMessage]=useState("");
 const [name,setName]=useState(""),[age,setAge]=useState(""),[country,setCountry]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState("");
 useEffect(()=>{if(!auth)return;return onAuthStateChanged(auth,setUser)},[]);
 const matches=useMemo(()=>people.filter(p=>liked.includes(p.name)),[liked]);
 const toggleLike=(name:string)=>setLiked(v=>v.includes(name)?v.filter(x=>x!==name):[...v,name]);
 const openAuth=(mode:AuthMode="register")=>{setAuthMode(mode);setAuthError("");setAuthMessage("");setShowJoin(true)};
 const submitAuth=async(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault();setAuthError("");setAuthMessage("");
  if(!auth||!db){setAuthError("Firebase is not configured yet. Please check the website deployment environment.");return}
  if(authMode==="register"&&Number(age)<18){setAuthError("NEXORA LOVE is for adults aged 18 and above.");return}
  setBusy(true);
  try{
   if(authMode==="register"){
    const credential=await createUserWithEmailAndPassword(auth,email.trim(),password);
    await updateProfile(credential.user,{displayName:name.trim()});
    await setDoc(doc(db,"users",credential.user.uid),{
     uid:credential.user.uid,displayName:name.trim(),age:Number(age),country:country.trim(),
     bio:"",photoURL:"",createdAt:serverTimestamp(),updatedAt:serverTimestamp()
    });
    setAuthMessage("Your account has been created. Welcome to NEXORA LOVE!");
   }else if(authMode==="login"){
    await signInWithEmailAndPassword(auth,email.trim(),password);
    setAuthMessage("You are signed in.");
   }else{
    await sendPasswordResetEmail(auth,email.trim());
    setAuthMessage("If an account exists for that email, a password-reset email has been sent.");
   }
  }catch(err){
   const code=(err as {code?:string}).code;
   const messages:Record<string,string>={
    "auth/email-already-in-use":"That email is already registered. Try logging in.",
    "auth/invalid-email":"Please enter a valid email address.",
    "auth/weak-password":"Choose a password with at least 6 characters.",
    "auth/invalid-credential":"Email or password is incorrect.",
    "auth/too-many-requests":"Too many attempts. Please wait and try again."
   };
   setAuthError(messages[code||""]||"We couldn't complete that request. Please try again.");
  }finally{setBusy(false)}
 };
 const logout=async()=>{if(auth)await signOut(auth)};
 return <div className={dark?"app dark":"app"}>
  <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Heart size={19} fill="currentColor"/></span><span>NEXORA <b>LOVE</b></span></a>
   <nav className="desktop-nav">{["Discover","Matches","Messages","Safety"].map(n=><button key={n} className={active===n?"nav-link selected":"nav-link"} onClick={()=>setActive(n)}>{n}{n==="Matches"&&liked.length>0&&<i>{liked.length}</i>}</button>)}</nav>
   <div className="top-actions"><button className="icon-btn" aria-label="Toggle theme" onClick={()=>setDark(!dark)}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button>{user?<><span className="login"><UserCircle size={16}/> {user.displayName||user.email}</span><button className="login" onClick={logout}><LogOut size={16}/> Log out</button></>:<><button className="login" onClick={()=>openAuth("login")}>Log in</button><button className="join" onClick={()=>openAuth("register")}>Join free <ArrowRight size={16}/></button></>}<button className="icon-btn mobile-menu" onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button></div>
  </header>
  {mobile&&<div className="mobile-nav">{["Discover","Matches","Messages","Safety"].map(n=><button key={n} onClick={()=>{setActive(n);setMobile(false)}}>{n}</button>)}</div>}
  <main>
   <section className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> A WORLD OF POSSIBILITY</div><h1>Real people.<br/><em>Real connections.</em></h1><p className="hero-sub">Your next great story could start anywhere. Meet thoughtful, interesting singles from around the world.</p><div className="hero-ctas"><button className="join large" onClick={()=>openAuth("register")}>Find your connection <ArrowRight size={17}/></button><span className="free-note"><ShieldCheck size={16}/> Free to join. Always you in control.</span></div><div className="social-proof"><div className="avatar-stack">{people.slice(0,3).map(p=><img key={p.name} src={p.image} alt="Member portrait"/>)}</div><div><b>A world full of possibilities</b><small>Meet beyond your borders</small></div></div></div>
    <div className="hero-art"><img className="hero-photo" src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1200&auto=format&fit=crop" alt="A couple sharing a happy moment"/><div className="floating-note"><span className="note-icon"><Heart fill="currentColor" size={16}/></span><div><b>Something meaningful</b><small>Starts with a hello.</small></div></div><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><span className="sparkle s1">✳</span><span className="sparkle s2">✦</span></div>
   </section>
   <section className="discovery" id="discover"><div className="section-heading"><div><div className="eyebrow"><Compass size={14}/> YOUR WORLD, YOUR WAY</div><h2>{active==="Matches"?"People you liked":active==="Discover"?"A few lovely people to meet":"Explore NEXORA LOVE"}</h2><p>{active==="Matches"?"Your likes are saved here on this device for now.":"Different places. Different stories. One place to connect."}</p></div><button className="filter-btn" onClick={()=>openAuth("register")}><SlidersHorizontal size={17}/> Filters</button></div>
    {active==="Messages"||active==="Safety"?<div className="notice-panel"><ShieldCheck size={24}/><h3>{active==="Messages"?"Your conversations start with a match":"Your safety comes first"}</h3><p>{active==="Messages"?"Messaging will be enabled after member matching is implemented.":"Block and report tools, privacy controls and profile protections are being built before public launch."}</p><button className="join" onClick={()=>openAuth("register")}>Get started <ArrowRight size={16}/></button></div>:<div className="people-grid">{(active==="Matches"?matches:people).map(p=><article className="person-card" key={p.name}><div className="person-image"><img src={p.image} alt={p.name}/><span className="location-pill"><MapPin size={12}/>{p.country}</span><button className={liked.includes(p.name)?"like-btn liked":"like-btn"} onClick={()=>toggleLike(p.name)} aria-label={liked.includes(p.name)?"Unlike "+p.name:"Like "+p.name}><Heart size={19} fill={liked.includes(p.name)?"currentColor":"none"}/></button></div><div className="person-info"><div className="person-title"><h3>{p.name}, {p.age}</h3><span className="online-dot">●</span></div><span className="distance">{p.distance}</span><p>{p.bio}</p><div className="tags">{p.tags.map(t=><span key={t}>{t}</span>)}</div></div></article>)}{active==="Matches"&&matches.length===0&&<div className="empty-state"><Heart size={28}/><h3>Your liked profiles will appear here</h3><p>Explore and tap the heart on someone you'd like to know.</p></div>}</div>}
   </section>
   <section className="values"><div><span className="value-icon"><GlobeIcon/></span><h3>Connections without borders</h3><p>Discover people and perspectives from across the globe.</p></div><div><span className="value-icon"><ShieldCheck/></span><h3>Your comfort matters</h3><p>Take things at your pace and choose what you share.</p></div><div><span className="value-icon"><Heart/></span><h3>Meaning over swipes</h3><p>Make space for conversations that could become something.</p></div></section>
   <section className="bottom-cta"><div><div className="eyebrow">YOUR STORY STARTS HERE</div><h2>Someone out there is<br/>hoping to meet you.</h2></div><button className="join large" onClick={()=>openAuth("register")}>Join NEXORA LOVE <ArrowRight size={17}/></button></section>
  </main>
  <footer><a className="brand" href="#"><span className="brand-mark"><Heart size={17} fill="currentColor"/></span><span>NEXORA <b>LOVE</b></span></a><span>© 2026 NEXORA LOVE · Built for meaningful connections.</span><div><a href="#safety" onClick={()=>setActive("Safety")}>Safety</a><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div></footer>
  {showJoin&&<div className="modal-backdrop" onClick={()=>setShowJoin(false)}><div className="join-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowJoin(false)}><X/></button><span className="brand-mark big"><Heart fill="currentColor"/></span><div className="eyebrow">{authMode==="login"?"WELCOME BACK":authMode==="reset"?"RESET PASSWORD":"JOIN THE COMMUNITY"}</div><h2>{authMode==="login"?"Welcome back.":authMode==="reset"?"Get back in.":"Your next chapter"}<br/><em>{authMode==="register"?"starts here.":"with NEXORA LOVE."}</em></h2>
   <form className="auth-form" onSubmit={submitAuth}>
    {authMode==="register"&&<><label>Display name<input required minLength={2} maxLength={40} value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label><label>Age (18+)<input required type="number" min="18" max="100" value={age} onChange={e=>setAge(e.target.value)} placeholder="Your age"/></label><label>Country<input required maxLength={80} value={country} onChange={e=>setCountry(e.target.value)} placeholder="Your country"/></label></>}
    <label>Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
    {authMode!=="reset"&&<label>Password<input required type="password" minLength={6} autoComplete={authMode==="login"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/></label>}
    {authError&&<p className="auth-error" role="alert">{authError}</p>}{authMessage&&<p className="auth-message" role="status">{authMessage}</p>}
    <button className="join large full" type="submit" disabled={busy}>{busy?"Please wait…":authMode==="login"?"Log in":authMode==="reset"?"Send reset email":"Create free account"} <ArrowRight size={17}/></button>
   </form>
   <div className="auth-switch">{authMode==="register"?<>Already registered? <button onClick={()=>{setAuthMode("login");setAuthError("");setAuthMessage("")}}>Log in</button></>:<>New to NEXORA LOVE? <button onClick={()=>{setAuthMode("register");setAuthError("");setAuthMessage("")}}>Create account</button></>}</div>
   {authMode!=="reset"&&<button className="reset-link" onClick={()=>{setAuthMode("reset");setAuthError("");setAuthMessage("")}}>Forgot password?</button>}
   {user&&<button className="reset-link" onClick={()=>setShowJoin(false)}>Close — signed in as {user.email}</button>}
   <p className="auth-footnote">By continuing, you confirm that you are at least 18 years old.</p>
  </div></div>}
 </div>
}
function GlobeIcon(){return <span className="globe-emoji">◎</span>}
