const fs=require('fs');
process.chdir('C:/Users/SEC/OneDrive/Desktop/fullstack/ecommerce/ecommerce_frontend/src');
const B=JSON.parse(fs.readFileSync('.ua/intermediate/batches.json','utf8')).batches.find(x=>x.batchIndex===2);
const imp=B.batchImportData;
const N=[],E=[];
const F={
'App.tsx':['Root application component that initializes AOS animations and defines all React Router routes, nesting storefront pages under AppLayout, guarded user pages under UserRoute and admin pages under ProtectedRoute.',['entry-point','routing','component','layout'],'moderate'],
'components/common/Logo.tsx':['Small reusable brand logo component linking home, with configurable text color and an admin variant.',['component','branding','ui'],'simple'],
'components/common/MovingLink.tsx':['Reusable animated link component used for call-to-action links on the home page and admin dashboard.',['component','navigation','ui'],'simple'],
'components/navigation/AdminSidebar.tsx':['Admin panel sidebar with NavLinks to dashboard, products, categories, reviews, orders and banner pages, a mobile toggle, and a logout action that revokes the refresh token and clears auth state.',['component','navigation','admin','auth'],'simple'],
'components/navigation/Footer.tsx':['Site-wide storefront footer with the logo, navigation link columns and social/contact information.',['component','navigation','layout','ui'],'moderate'],
'constants/patterns.ts':["Shared regex constants; exports a strict emailPattern requiring a top-level domain, stricter than yup's built-in email check.",['constants','validation','utility'],'simple'],
'layout/AdminLayout.tsx':['Admin shell layout that places the AdminSidebar beside a router Outlet for admin pages.',['layout','admin','component'],'simple'],
'layout/AppLayout.tsx':['Storefront shell layout rendering Header, a router Outlet for page content, and Footer.',['layout','component','routing'],'simple'],
'main.tsx':['Application bootstrap that mounts App inside StrictMode, the Redux Provider and BrowserRouter, and loads global CSS including AOS styles.',['entry-point','bootstrap','redux','routing'],'simple'],
'pages/Login.tsx':['Customer login and registration page using formik/yup validation, calling the login/register APIs, storing the returned user and tokens in the auth slice and redirecting back to the originally requested page.',['page','auth','form','validation'],'moderate'],
'pages/SampleImage.tsx':['Product image gallery page that renders a grid of image tiles for a product id taken from route params and location state.',['page','gallery','component'],'moderate'],
'pages/User.tsx':['Customer account page showing username and email from the auth slice with a logout button that revokes the refresh token server-side and clears local auth.',['page','auth','profile'],'simple'],
'pages/admin/AdminDashBoard.tsx':['Admin dashboard page that loads categories, products, reviews and users to display stat cards and a stock-status table of products.',['page','admin','dashboard','data-fetching'],'moderate'],
'pages/admin/AdminLogin.tsx':['Admin sign-in page with a formik/yup validated form that calls the admin login API, stores the admin user with isAdmin in the auth slice and navigates to the dashboard.',['page','admin','auth','form'],'moderate'],
'store/slice/auth/authSlice.ts':['Redux Toolkit auth slice that hydrates the user from localStorage and exposes addUser, clearUser and updateTokens reducers for login, logout and token refresh.',['redux','state-management','auth','slice'],'simple'],
'store/store.ts':['Configures the Redux store combining all feature slices, wires the API client token-refresh/sign-out callbacks, and persists auth state to localStorage via store.subscribe; exports RootState and AppDispatch types.',['redux','store','state-management','persistence','singleton'],'moderate'],
'utils/ProtectedRoute.tsx':['Admin route guard that redirects to /admin/login unless the auth slice has isAdmin, otherwise rendering AdminLayout.',['route-guard','auth','admin','routing'],'simple'],
'utils/UserRoute.tsx':['Customer route guard for cart, orders and checkout that toasts and redirects to /login (preserving the return path) when no access token exists.',['route-guard','auth','routing'],'simple'],
};
const fn={
'App.tsx':[['ScrollToTop',25,35,'Scrolls the window to the top on every route change unless the URL contains a hash anchor.',['utility','routing','hook'],false],['App',37,82,'Root component that initializes and refreshes AOS per route and declares the full route tree with layout and guard wrappers.',['component','routing','entry-point'],true]],
'components/common/Logo.tsx':[['Logo',4,14,'Renders the brand logo link with color and admin options.',['component','branding'],true]],
'components/common/MovingLink.tsx':[['MovingLink',4,17,'Renders a styled animated router link.',['component','navigation'],true]],
'components/navigation/AdminSidebar.tsx':[['AdminSidebar',10,56,'Admin navigation sidebar with mobile toggle and logout handler.',['component','navigation','admin'],true]],
'components/navigation/Footer.tsx':[['Footer',17,79,'Renders the storefront footer markup with logo and link columns.',['component','layout'],true]],
'layout/AdminLayout.tsx':[['AdminLayout',4,17,'Lays out the admin sidebar next to the routed admin page content.',['layout','admin'],true]],
'layout/AppLayout.tsx':[['AppLayout',5,19,'Wraps storefront routes with Header and Footer around an Outlet.',['layout','component'],true]],
'pages/Login.tsx':[['Login',25,187,'Login/register form component that authenticates via the backend and stores the session in Redux.',['page','auth','form'],true]],
'pages/SampleImage.tsx':[['SampleImage',13,62,'Renders the product sample image gallery based on route parameters.',['page','gallery'],true]],
'pages/User.tsx':[['User',8,53,'Displays the profile card and handles logout.',['page','auth'],true]],
'pages/admin/AdminDashBoard.tsx':[['StatCard',33,45,'Small presentational card showing a dashboard statistic with icon and label.',['component','ui','dashboard'],false],['AdminDashBoard',47,145,'Fetches dashboard data and renders stat cards plus the product stock table.',['page','admin','dashboard'],true]],
'pages/admin/AdminLogin.tsx':[['AdminLogin',19,121,'Admin login form that authenticates and flags the session as admin.',['page','admin','auth'],true]],
'utils/ProtectedRoute.tsx':[['ProtectedRoute',7,19,'Guards admin routes by checking isAdmin in auth state.',['route-guard','admin'],true]],
'utils/UserRoute.tsx':[['UserRoute',8,27,'Guards customer routes by requiring an access token, redirecting to login with the return path.',['route-guard','auth'],true]],
};
const e=(s,t,type,w)=>E.push({source:s,target:t,type,direction:'forward',weight:w});
for(const [p,[s,t,c]] of Object.entries(F)){
  const node={id:'file:'+p,type:'file',name:p.split('/').pop(),filePath:p,summary:s,tags:t,complexity:c};
  if(p==='store/store.ts') node.languageNotes='Uses store.subscribe with a reference-equality check on the auth slice to persist only on change, and ReturnType<typeof store.getState> to derive the RootState type.';
  N.push(node);
  for(const ip of imp[p]||[]) e('file:'+p,'file:'+ip,'imports',0.7);
  for(const [n,a,b,su,tg,ex] of fn[p]||[]){const id=`function:${p}:${n}`;
    N.push({id,type:'function',name:n,filePath:p,lineRange:[a,b],summary:su,tags:tg,complexity:(b-a>40?'moderate':'simple')});
    e('file:'+p,id,'contains',1.0); if(ex) e('file:'+p,id,'exports',0.8);}
}
const C=(a,b)=>e(a,b,'calls',0.8);const fnid=(p,n)=>`function:${p}:${n}`;
const BH='helpers/backend_helper.ts';
[['ProtectedRoute','utils/ProtectedRoute.tsx'],['UserRoute','utils/UserRoute.tsx'],['AppLayout','layout/AppLayout.tsx'],['Login','pages/Login.tsx'],['User','pages/User.tsx'],['SampleImage','pages/SampleImage.tsx'],['AdminLogin','pages/admin/AdminLogin.tsx'],['AdminDashBoard','pages/admin/AdminDashBoard.tsx']].forEach(([n,p])=>C(fnid('App.tsx','App'),fnid(p,n)));
C(fnid('App.tsx','App'),fnid('App.tsx','ScrollToTop'));
C(fnid('App.tsx','App'),fnid('pages/Home.tsx','Home'));C(fnid('App.tsx','App'),fnid('pages/Cart.tsx','Cart'));C(fnid('App.tsx','App'),fnid('pages/Product.tsx','ProductPage'));
C(fnid('utils/ProtectedRoute.tsx','ProtectedRoute'),fnid('layout/AdminLayout.tsx','AdminLayout'));
C(fnid('layout/AdminLayout.tsx','AdminLayout'),fnid('components/navigation/AdminSidebar.tsx','AdminSidebar'));
C(fnid('layout/AppLayout.tsx','AppLayout'),fnid('components/navigation/Footer.tsx','Footer'));
C(fnid('layout/AppLayout.tsx','AppLayout'),fnid('components/navigation/Header.tsx','Header'));
C(fnid('components/navigation/AdminSidebar.tsx','AdminSidebar'),fnid('components/common/Logo.tsx','Logo'));
C(fnid('components/navigation/Footer.tsx','Footer'),fnid('components/common/Logo.tsx','Logo'));
C(fnid('components/navigation/AdminSidebar.tsx','AdminSidebar'),fnid(BH,'postLogout'));
C(fnid('pages/User.tsx','User'),fnid(BH,'postLogout'));
C(fnid('pages/Login.tsx','Login'),fnid(BH,'postLogin'));C(fnid('pages/Login.tsx','Login'),fnid(BH,'postRegister'));
C(fnid('pages/admin/AdminLogin.tsx','AdminLogin'),fnid(BH,'postAdminLogin'));
C(fnid('pages/admin/AdminLogin.tsx','AdminLogin'),fnid('components/common/Logo.tsx','Logo'));
['getAdminProducts','getReviews','getUsers'].forEach(n=>C(fnid('pages/admin/AdminDashBoard.tsx','AdminDashBoard'),fnid(BH,n)));
C(fnid('pages/admin/AdminDashBoard.tsx','AdminDashBoard'),fnid('store/asyncThunk/categoryThunk.ts','fetchCategories'));
C(fnid('pages/admin/AdminDashBoard.tsx','AdminDashBoard'),fnid('pages/admin/AdminDashBoard.tsx','StatCard'));
C(fnid('pages/admin/AdminDashBoard.tsx','AdminDashBoard'),fnid('components/common/MovingLink.tsx','MovingLink'));
C('file:store/store.ts',fnid('helpers/api_client.ts','setupAuthRefresh'));
const ids=new Set(N.map(n=>n.id));if(ids.size!==N.length)throw new Error('dup');
const okExt=new Set();for(const v of Object.values(imp))v.forEach(x=>okExt.add('file:'+x));
for(const v of Object.values(B.neighborMap))v.forEach(nb=>{okExt.add('file:'+nb.path);nb.symbols.forEach(s=>okExt.add(`function:${nb.path}:${s}`))});
for(const x of E){if(x.source===x.target)throw new Error('self');for(const z of[x.source,x.target])if(!ids.has(z)&&!okExt.has(z))throw new Error('bad '+z);}
const impSum=Object.values(imp).reduce((a,v)=>a+v.length,0);console.log('imports',E.filter(x=>x.type==='imports').length,impSum,'nodes',N.length,'edges',E.length);
const out='.ua/intermediate/';
if(N.length<=60&&E.length<=120){fs.writeFileSync(out+'batch-2.json',JSON.stringify({nodes:N,edges:E},null,1));console.log('single');}
else{const parts=Math.ceil(Math.max(N.length/60,E.length/120));const files=Object.keys(F).sort();const sz=Math.ceil(files.length/parts);
for(let k=0;k<parts;k++){const fs2=new Set(files.slice(k*sz,(k+1)*sz));const nn=N.filter(n=>fs2.has(n.filePath));const ni=new Set(nn.map(n=>n.id));const ee=E.filter(x=>ni.has(x.source));
fs.writeFileSync(out+`batch-2-part-${k+1}.json`,JSON.stringify({nodes:nn,edges:ee},null,1));console.log('part',k+1,nn.length,ee.length);}}
