
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
/* WuResGrp's Project */
const supabase = createClient(
	'https://becwqxslretdluxtjfwb.supabase.co', 
	'sb_publishable_4vbRXO-L2_RCSbJI6Sxweg_WhuckUgD'
);

import { downloadMasking } from "../download.js"

/* 【待填写】开放下载时，在此填入 Storage 中 computation-tools 桶 M57/ 文件夹下的文件路径
   （第一层文件夹名必须与下方资源名完全一致）；公告模式下不会用到，留空即可 */
const fileNames = [];

const commentLabels = [];

/* 本页面全部文件归属的资源名称；下载前按用户 metadata 中批准的 resources 校验 */
const requiredResource = "M57";

/* ==================== 临时公告模式（M57 暂不开放下载，改为邮件申请） ====================
   已登录用户点击 Download 显示提示弹窗（不进入下载流程）；未登录用户仍跳转登录页。
   【恢复方法】① 在上方 fileNames 中填好文件路径；② 把下方 NOTICE_ONLY 改回 false，
   即可恢复与 Force Field Factory / MODEX 相同的
   “登录 → accessed_resources 校验 → 下载弹窗”流程。 */
const NOTICE_ONLY = true;

const M57_NOTICE_HTML =
    'M57 is available from Prof. Wu ' +
    '(<a href="mailto:xpwu@ecust.edu.cn">xpwu@ecust.edu.cn</a>)' +
    ' upon request.';

function showNoticeModal() {
    const masking = document.getElementById('download-masking');
    const modal = document.getElementById('download-modal');
    const userName = document.getElementById('download-user-name');
    const options = document.getElementById('download-options');
    const userInfo = document.getElementById('user-info-div');
    if (!masking || !modal) return;

    userName.textContent = 'Notice';
    options.innerHTML = `<p class="m57-notice-text">${M57_NOTICE_HTML}</p>`;
    if (userInfo) userInfo.style.display = 'none'; // 公告模式不显示退出登录按钮
    masking.onclick = (e) => {
        if (!modal.contains(e.target)) masking.classList.remove('is-open'); // 点弹窗外部关闭
    };
    masking.classList.add('is-open');
}

document.addEventListener('DOMContentLoaded', async function() {

    const downloadBtn = document.getElementById('M57-download');

    downloadBtn.addEventListener('click', async () => {
        // getUser() 实时读取服务端用户资料，管理员授权后无需重新登录即可生效
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            sessionStorage.setItem("post_login_next", window.location.href);
            window.location.href = '/login/';
            return;
        }

        // 临时公告模式：M57 暂不开放下载，登录用户点击显示提示弹窗（恢复方法见 NOTICE_ONLY 定义处注释）；
        // fileNames 还没填时也只显示公告，避免提前改了开关却被导向重新申请页
        if (NOTICE_ONLY || fileNames.length === 0) {
            showNoticeModal();
            return;
        }

        // accessed_resources 是管理员授权键；未授权则转到重新申请页，并携带资源名供预勾选
        const grantedResources = user.user_metadata?.accessed_resources || [];
        if (!grantedResources.includes(requiredResource)) {
            sessionStorage.setItem("reapply_resource", requiredResource);
            window.location.href = '/reapply/';
            return;
        }

        downloadMasking(user, fileNames, commentLabels);
    });

});
