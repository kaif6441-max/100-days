const STORAGE_KEY = "campuspulse_issues_v1";

const seedIssues = [
  {id:"CP-1048",title:"Wi-Fi connectivity issue in Block C",category:"Wi-Fi & IT",priority:"High",location:"Academic Block C",description:"The campus Wi-Fi keeps disconnecting on the second and third floors, making it difficult to attend online classes.",status:"Under review",createdBy:"Campus User",createdAt:"2026-12-02T09:20:00"},
  {id:"CP-1047",title:"Broken projector in Room 204",category:"Classroom",priority:"Medium",location:"Academic Block A, Room 204",description:"The projector turns on but displays a blank screen. This has affected two lectures.",status:"In progress",createdBy:"Campus User",createdAt:"2026-12-01T13:45:00"},
  {id:"CP-1046",title:"Water leakage near the library entrance",category:"Infrastructure",priority:"High",location:"Central Library",description:"There is water leaking from the ceiling near the entrance. The floor becomes slippery.",status:"Submitted",createdBy:"Campus User",createdAt:"2026-11-30T11:10:00"},
  {id:"CP-1045",title:"Dustbins need to be cleared",category:"Cleanliness",priority:"Low",location:"Cafeteria, Ground Floor",description:"The bins near the cafeteria have been full since yesterday afternoon.",status:"Resolved",createdBy:"Campus User",createdAt:"2026-11-28T10:00:00"}
];

const $ = (id) => document.getElementById(id);
let issues = loadIssues();
let currentView = "overview";
let toastTimer;

function loadIssues(){
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [...seedIssues];
  } catch {
    return [...seedIssues];
  }
}
function saveIssues(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(issues)); }
function escapeHTML(value){
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function formatDate(dateString){
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
}
function getIcon(category){
  return {"Infrastructure":"⌂","Classroom":"▣","Wi-Fi & IT":"⌁","Cleanliness":"♧","Safety":"盾","Other":"⋯"}[category] || "▤";
}
function getStatusClass(status){ return status.toLowerCase().replaceAll(" ","-"); }
function showToast(message){
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove("show"),2600);
}
function updateStats(){
  $("totalStat").textContent = issues.length;
  $("reviewStat").textContent = issues.filter(x=>x.status==="Under review" || x.status==="Submitted").length;
  $("progressStat").textContent = issues.filter(x=>x.status==="In progress").length;
  $("resolvedStat").textContent = issues.filter(x=>x.status==="Resolved").length;
  $("navCount").textContent = issues.length;
}
function getVisibleIssues(){
  const query = $("searchInput").value.trim().toLowerCase();
  const status = $("statusFilter").value;
  const category = $("categoryFilter").value;
  return issues.filter(issue=>{
    const matchesView = currentView !== "my" || issue.createdBy === "Campus User";
    const haystack = [issue.title,issue.description,issue.location,issue.category,issue.id].join(" ").toLowerCase();
    return matchesView && (!query || haystack.includes(query)) && (status==="all" || issue.status===status) && (category==="all" || issue.category===category);
  }).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
}
function renderIssues(){
  const list = $("reportList");
  const visible = getVisibleIssues();
  const isAdmin = $("roleSelect").value === "admin";
  list.innerHTML = visible.map(issue=>`
    <article class="report-row">
      <div class="category-icon ${escapeHTML(issue.category.toLowerCase().split(" ")[0].replace("&","other"))}">${getIcon(issue.category)}</div>
      <div class="report-main">
        <div class="report-title-line"><span class="report-title">${escapeHTML(issue.title)}</span><span class="priority ${escapeHTML(issue.priority)}">${escapeHTML(issue.priority)}</span></div>
        <div class="report-meta"><span>${escapeHTML(issue.id)}</span><span>${escapeHTML(issue.category)}</span><span>${escapeHTML(issue.location)}</span><span>${formatDate(issue.createdAt)}</span></div>
      </div>
      <div class="report-right">
        ${isAdmin ? `<select class="admin-status" data-status-id="${escapeHTML(issue.id)}" aria-label="Change status for ${escapeHTML(issue.id)}">${["Submitted","Under review","In progress","Resolved"].map(s=>`<option ${issue.status===s?"selected":""}>${s}</option>`).join("")}</select><button class="row-delete" data-delete-id="${escapeHTML(issue.id)}" title="Delete report" aria-label="Delete ${escapeHTML(issue.id)}">×</button>` : `<span class="status ${getStatusClass(issue.status)}">${escapeHTML(issue.status)}</span>`}
      </div>
    </article>`).join("");
  $("emptyState").classList.toggle("hidden",visible.length!==0);
  list.classList.toggle("hidden",visible.length===0);
  $("resultCount").textContent = `Showing ${visible.length} of ${issues.length} reports`;
  updateStats();
}
function openDialog(){ $("issueDialog").showModal(); $("issueTitle").focus(); }
function closeDialog(){ $("issueDialog").close(); $("issueForm").reset(); }
function makeId(){
  const next = Math.max(1048,...issues.map(x=>Number(x.id.replace("CP-",""))||0))+1;
  return `CP-${next}`;
}
function submitIssue(event){
  event.preventDefault();
  const title = $("issueTitle").value.trim();
  const category = $("issueCategory").value;
  const location = $("issueLocation").value.trim();
  const description = $("issueDescription").value.trim();
  if(!title || !category || !location || !description){ showToast("Please complete all required fields."); return; }
  const duplicate = issues.find(x=>x.title.toLowerCase()===title.toLowerCase() && x.category===category && x.location.toLowerCase()===location.toLowerCase());
  if(duplicate && !confirm(`A similar report (${duplicate.id}) already exists. Submit another anyway?`)) return;
  issues.unshift({id:makeId(),title,category,priority:$("issuePriority").value,location,description,status:"Submitted",createdBy:"Campus User",createdAt:new Date().toISOString()});
  saveIssues(); closeDialog(); currentView="issues"; setActiveNav("issues"); renderIssues();
  $("listTitle").textContent="All reports"; $("listDescription").textContent="Track issues reported by the campus community.";
  showToast("Your report has been submitted.");
}
function setActiveNav(view){
  currentView=view;
  document.querySelectorAll(".nav-item").forEach(btn=>btn.classList.toggle("active",btn.dataset.view===view));
  const names={overview:"Overview",issues:"All reports",my:"My reports"};
  $("crumb").textContent=names[view];
  $("pageTitle").innerHTML=view==="my"?'Your reports<span class="wave">.</span>':view==="issues"?'All reports<span class="wave">.</span>':'Good afternoon<span class="wave">.</span>';
  $("pageSubtitle").textContent=view==="my"?"Reports submitted from this browser session.":view==="issues"?"Browse and manage campus reports.":"Here’s what’s happening around your campus today.";
  $("listTitle").textContent=view==="my"?"My reports":view==="issues"?"All reports":"Recent reports";
  $("listDescription").textContent=view==="my"?"Reports submitted from this browser.": "Track issues reported by the campus community.";
  $("viewAllBtn").classList.toggle("hidden",view==="issues");
  renderIssues();
  $("sidebar").classList.remove("open");
}
function resetFilters(){
  $("searchInput").value=""; $("statusFilter").value="all"; $("categoryFilter").value="all"; renderIssues();
}

$("newIssueBtn").addEventListener("click",openDialog);
$("heroReportBtn").addEventListener("click",openDialog);
$("sidebarReport").addEventListener("click",openDialog);
$("closeDialog").addEventListener("click",closeDialog);
$("cancelDialog").addEventListener("click",closeDialog);
$("issueForm").addEventListener("submit",submitIssue);
$("roleSelect").addEventListener("change",()=>{renderIssues();showToast($("roleSelect").value==="admin"?"Admin demo controls enabled.":"Student view enabled.");});
document.querySelectorAll(".nav-item").forEach(btn=>btn.addEventListener("click",()=>setActiveNav(btn.dataset.view)));
$("viewAllBtn").addEventListener("click",()=>setActiveNav("issues"));
["searchInput","statusFilter","categoryFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",renderIssues));
$("clearFilters").addEventListener("click",resetFilters);
$("reportList").addEventListener("change",event=>{
  const id=event.target.dataset.statusId;
  if(!id) return;
  const issue=issues.find(x=>x.id===id);
  if(issue){issue.status=event.target.value;saveIssues();renderIssues();showToast(`${id} status updated.`);}
});
$("reportList").addEventListener("click",event=>{
  const id=event.target.dataset.deleteId;
  if(!id) return;
  if(!confirm(`Delete report ${id}? This cannot be undone.`)) return;
  issues=issues.filter(x=>x.id!==id);saveIssues();renderIssues();showToast("Report deleted.");
});
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));

const now=new Date();
$("todayLabel").textContent=now.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"}).toUpperCase()+" · CAMPUS OPERATIONS";
const hour=now.getHours();
$("pageTitle").innerHTML=(hour<12?"Good morning":hour<17?"Good afternoon":"Good evening")+'<span class="wave">.</span>';
renderIssues();
