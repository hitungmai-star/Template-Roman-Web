// app.js - Main Application Logic
const GOOGLE_API_URL = "https://script.google.com/macros/s/AKfycbyf4SOKU8P01CBeaubQPZ9xA4Fnrj4a7C41gHWNvQrB_SVQJ3Ng5mP2sYy8ZP7q9DBOeA/exec";
        
let teamData = {}; 

// DOM Elements
const loadingOverlay = document.getElementById('loadingOverlay');
const btnSubmit = document.getElementById('btnSubmit');

// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(registration => console.log('ServiceWorker registered with scope:', registration.scope))
            .catch(error => console.error('ServiceWorker registration failed:', error));
    });
}

function fetchTeams() {
    const loadingText = document.getElementById('loadingText');
    if (loadingText) loadingText.innerText = "Đang tải dữ liệu...";
    loadingOverlay.classList.add('show');
    
    fetch(GOOGLE_API_URL)
        .then(response => response.json())
        .then(result => {
            if (result.status === 'success') {
                teamData = result.data;
                populateTeamDropdown();
                loadingOverlay.classList.remove('show');
            } else {
                console.error('Error loading DB:', result.message);
                showToast('Lỗi tải dữ liệu DB: ' + result.message, true);
                loadingOverlay.classList.remove('show');
            }
        })
        .catch(error => {
            console.error('Fetch error:', error);
            showToast('Lỗi kết nối khi tải danh sách nhân sự!', true);
            loadingOverlay.classList.remove('show');
        });
}

let teamsList = [];

function populateTeamDropdown() {
    teamsList = Object.keys(teamData);
    
    // Init Room selects
    setupSearchableDropdown('teamThucTe', 'dropdown-teamThucTe', teamsList, (val) => {
        onTeamChange('teamThucTe', 'saleThucTe');
    });
    
    setupSearchableDropdown('teamDungSo', 'dropdown-teamDungSo', teamsList, (val) => {
        onTeamChange('teamDungSo', 'saleDungSo');
    });
    
    setupSearchableDropdown('teamGopY', 'dropdown-teamGopY', teamsList, (val) => {
        onTeamChange('teamGopY', 'saleGopY');
    });
}

function onTeamChange(teamId, saleId) {
    const selectedTeam = document.getElementById(teamId).value;
    const saleInput = document.getElementById(saleId);
    saleInput.value = ''; // clear current selection
    
    if (selectedTeam && teamData[selectedTeam]) {
        saleInput.disabled = false;
        setupSearchableDropdown(saleId, 'dropdown-' + saleId, teamData[selectedTeam], null);
    } else {
        saleInput.disabled = true;
    }
}

function setupSearchableDropdown(inputId, dropdownId, dataArray, onChangeCallback) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    
    const handleOpen = (e) => {
        if(input.disabled) return;
        
        if (window.innerWidth <= 640) {
            e.preventDefault();
            input.blur();
            openMobileSelect(inputId, dataArray, onChangeCallback);
        } else {
            renderOptions('');
            dropdown.classList.add('show');
        }
    };

    input.onfocus = handleOpen;
    input.onclick = handleOpen;
    
    input.oninput = (e) => {
        if (window.innerWidth > 640) {
            renderOptions(e.target.value);
            dropdown.classList.add('show');
        }
    };

    function renderOptions(filterText) {
        dropdown.innerHTML = '';
        const filtered = dataArray.filter(item => item.toLowerCase().includes(filterText.toLowerCase()));
        
        if (filtered.length === 0) {
            dropdown.innerHTML = '<div class="select-option empty">Không tìm thấy</div>';
            return;
        }

        filtered.forEach(item => {
            const div = document.createElement('div');
            div.className = 'select-option';
            div.textContent = item;
            // Use mousedown to prevent input blur before click registers
            div.onmousedown = (e) => { 
                e.preventDefault();
                input.value = item;
                dropdown.classList.remove('show');
                if (onChangeCallback) onChangeCallback(item);
            };
            dropdown.appendChild(div);
        });
    }
}

// Global click to close dropdowns and strictly enforce selection (Desktop)
document.addEventListener('mousedown', (e) => {
    if (window.innerWidth <= 640) return;
    document.querySelectorAll('.select-dropdown').forEach(dropdown => {
        const wrapper = dropdown.closest('.custom-select');
        if (wrapper && !wrapper.contains(e.target)) {
            dropdown.classList.remove('show');
            const input = wrapper.querySelector('.select-input');
            const dataId = input.id;
            
            if (dataId === 'teamThucTe' || dataId === 'teamDungSo' || dataId === 'teamGopY') {
                if (input.value && !teamsList.includes(input.value)) {
                    input.value = '';
                    if (dataId === 'teamThucTe') document.getElementById('saleThucTe').disabled = true;
                    if (dataId === 'teamDungSo') document.getElementById('saleDungSo').disabled = true;
                    if (dataId === 'teamGopY') document.getElementById('saleGopY').disabled = true;
                }
            } else if (dataId === 'saleThucTe' || dataId === 'saleDungSo' || dataId === 'saleGopY') {
                const teamInput = document.getElementById(dataId.replace('sale', 'team'));
                if (teamInput && teamData[teamInput.value]) {
                     if (input.value && !teamData[teamInput.value].includes(input.value)) input.value = '';
                }
            }
        }
    });
});

// ----------------------------------------
// Mobile Bottom Sheet Logic
// ----------------------------------------
let currentMobileSelectCallback = null;
let currentMobileSelectData = [];

function openMobileSelect(inputId, dataArray, onChangeCallback) {
    const sheet = document.getElementById('mobileSelectSheet');
    const title = document.getElementById('mobileSelectTitle');
    const searchInput = document.getElementById('mobileSelectSearch');
    
    // Set title based on label
    const label = document.querySelector(`label[for="${inputId}"]`);
    title.innerHTML = label ? label.innerHTML.replace('<span style="color: red;">*</span>', '').trim() : 'Chọn thông tin';
    
    searchInput.value = '';
    currentMobileSelectData = dataArray;
    currentMobileSelectCallback = (val) => {
        document.getElementById(inputId).value = val;
        closeMobileSelect();
        
        if (onChangeCallback) onChangeCallback(val);
    };
    
    renderMobileList('');
    
    sheet.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeMobileSelect() {
    const sheet = document.getElementById('mobileSelectSheet');
    sheet.classList.remove('show');
    document.body.style.overflow = 'auto';
}

function renderMobileList(filterText) {
    const list = document.getElementById('mobileSelectList');
    list.innerHTML = '';
    
    const filtered = currentMobileSelectData.filter(item => item.toLowerCase().includes(filterText.toLowerCase()));
    
    if (filtered.length === 0) {
        list.innerHTML = '<div class="bottom-sheet-option" style="color: var(--text-muted); text-align: center;">Không tìm thấy kết quả</div>';
        return;
    }

    filtered.forEach(item => {
        const div = document.createElement('div');
        div.className = 'bottom-sheet-option';
        div.textContent = item;
        div.onclick = () => {
            if (currentMobileSelectCallback) currentMobileSelectCallback(item);
        };
        list.appendChild(div);
    });
}

// Ensure the mobile elements exist before adding listeners
const searchInput = document.getElementById('mobileSelectSearch');
const sheet = document.getElementById('mobileSelectSheet');

if (searchInput) {
    searchInput.addEventListener('input', (e) => renderMobileList(e.target.value));
}

if (sheet) {
    sheet.addEventListener('mousedown', (e) => {
        if (e.target.id === 'mobileSelectSheet') closeMobileSelect();
    });
}

// Toggle readonly state for inputs on mobile to prevent virtual keyboard popups
function handleResize() {
    const isMobile = window.innerWidth <= 640;
    document.querySelectorAll('.select-input').forEach(input => {
        if (isMobile) {
            input.setAttribute('readonly', 'true');
        } else {
            input.removeAttribute('readonly');
        }
    });
}
window.addEventListener('resize', handleResize);
handleResize();

let currentTab = 'khaibao';

function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('tabKhaiBao').style.display = 'none';
    document.getElementById('tabGopY').style.display = 'none';
    
    if (tabId === 'khaibao') {
        document.querySelector('.tab-btn:nth-child(1)').classList.add('active');
        document.getElementById('tabKhaiBao').style.display = 'block';
    } else {
        document.querySelector('.tab-btn:nth-child(2)').classList.add('active');
        document.getElementById('tabGopY').style.display = 'block';
    }
}

document.getElementById('chkDungSo').addEventListener('change', function() {
    const rowDungSo = document.getElementById('rowDungSo');
    if (this.checked) {
        rowDungSo.style.display = 'none';
    } else {
        rowDungSo.style.display = 'flex';
    }
});

document.getElementById('chkDoiTac').addEventListener('change', function() {
    const wrapperDoiTac = document.getElementById('wrapperDoiTac');
    const rowCoChe = document.getElementById('rowCoChe');
    if (this.checked) {
        wrapperDoiTac.style.display = 'block';
        rowCoChe.style.display = 'none';
        document.getElementById('coCheGdKhoi').value = '';
        document.getElementById('coCheGdkd').value = '';
        document.getElementById('coCheSale').value = '';
    } else {
        wrapperDoiTac.style.display = 'none';
        rowCoChe.style.display = 'flex';
        document.getElementById('tenDoiTac').value = '';
        document.getElementById('coCheDoiTac').value = '';
        document.querySelector('input[name="loaiDoiTac"][value="Pháp nhân"]').checked = true;
    }
});

function clearForm() {
    if (currentTab === 'khaibao') {
        document.getElementById('maCan').value = '';
        
        document.getElementById('teamThucTe').value = '';
        document.getElementById('saleThucTe').value = '';
        document.getElementById('saleThucTe').disabled = true;
        
        document.getElementById('teamDungSo').value = '';
        document.getElementById('saleDungSo').value = '';
        document.getElementById('saleDungSo').disabled = true;
        
        document.getElementById('coCheGdKhoi').value = '';
        document.getElementById('coCheGdkd').value = '';
        document.getElementById('coCheSale').value = '';
        
        document.getElementById('tenDoiTac').value = '';
        document.getElementById('coCheDoiTac').value = '';
        document.querySelector('input[name="loaiDoiTac"][value="Pháp nhân"]').checked = true;
        document.getElementById('wrapperDoiTac').style.display = 'none';
        
        document.getElementById('chkDungSo').checked = true;
        document.getElementById('rowDungSo').style.display = 'none';
        
        document.getElementById('chkDoiTac').checked = false;
        document.getElementById('rowCoChe').style.display = 'flex';
    } else {
        document.getElementById('teamGopY').value = '';
        document.getElementById('saleGopY').value = '';
        document.getElementById('saleGopY').disabled = true;
        document.getElementById('sdtGopY').value = '';
        document.getElementById('noiDungGopY').value = '';
    }
}

async function submitData() {
    if (currentTab === 'khaibao') {
        const maCan = document.getElementById('maCan').value.trim();
        const phongKinhDoanhThucTe = document.getElementById('teamThucTe').value;
        const saleThucTe = document.getElementById('saleThucTe').value;
        
        let phongKinhDoanhDungSo = document.getElementById('teamDungSo').value;
        let saleDungSo = document.getElementById('saleDungSo').value;
        
        if (document.getElementById('chkDungSo').checked) {
            phongKinhDoanhDungSo = phongKinhDoanhThucTe;
            saleDungSo = saleThucTe;
        }
        
        const isDoiTac = document.getElementById('chkDoiTac').checked;
        const loaiDoiTac = document.querySelector('input[name="loaiDoiTac"]:checked').value;
        const tenDoiTac = document.getElementById('tenDoiTac').value.trim();
        const coCheDoiTac = document.getElementById('coCheDoiTac').value.trim();
        
        const coCheGdKhoi = document.getElementById('coCheGdKhoi').value.trim();
        const coCheGdkd = document.getElementById('coCheGdkd').value.trim();
        const coCheSale = document.getElementById('coCheSale').value.trim();
        
        if (!maCan || !phongKinhDoanhThucTe || !saleThucTe) {
            alert("Vui lòng điền đầy đủ các trường bắt buộc (*).");
            return;
        }

        if (isDoiTac) {
            if (!tenDoiTac || !coCheDoiTac) {
                alert("Vui lòng nhập Tên đối tác và Cơ chế đối tác.");
                return;
            }
        } else {
            if (!coCheGdKhoi || !coCheGdkd || !coCheSale) {
                alert("Vui lòng nhập đầy đủ Cơ chế GĐ khối, Cơ chế GDKD và Cơ chế Sale.");
                return;
            }
        }

        const payload = {
            action: "khaibao",
            maCan: maCan,
            phongKinhDoanhThucTe: phongKinhDoanhThucTe,
            saleThucTe: saleThucTe,
            phongKinhDoanhDungSo: phongKinhDoanhDungSo,
            saleDungSo: saleDungSo,
            loaiDoiTac: isDoiTac ? loaiDoiTac : "",
            tenDoiTac: isDoiTac ? tenDoiTac : "",
            coCheDoiTac: isDoiTac ? coCheDoiTac : "",
            coCheGdKhoi: isDoiTac ? "" : coCheGdKhoi,
            coCheGdkd: isDoiTac ? "" : coCheGdkd,
            coCheSale: isDoiTac ? "" : coCheSale
        };
        
        sendPayload(payload);
    } else {
        const teamGopY = document.getElementById('teamGopY').value;
        const saleGopY = document.getElementById('saleGopY').value;
        const sdtGopY = document.getElementById('sdtGopY').value.trim();
        const noiDungGopY = document.getElementById('noiDungGopY').value.trim();
        
        if (!teamGopY || !saleGopY || !sdtGopY || !noiDungGopY) {
            alert("Vui lòng điền đầy đủ các trường bắt buộc (*).");
            return;
        }
        
        const payload = {
            action: "gopy",
            team: teamGopY,
            sale: saleGopY,
            sdt: sdtGopY,
            noiDung: noiDungGopY
        };
        
        sendPayload(payload);
    }
}

async function sendPayload(payload) {
    const submitBtn = document.querySelector('.btn-primary');
    submitBtn.disabled = true;
    submitBtn.innerText = "ĐANG GỬI...";
    
    const overlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    if (loadingText) loadingText.innerText = "Đang gửi dữ liệu...";
    overlay.classList.add('show');
    
    try {
        await fetch(GOOGLE_API_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify(payload)
        });
        
        // Vì sử dụng no-cors, trình duyệt không thể đọc nội dung response
        // Mặc định coi như thành công nếu không bị lỗi network
        showToast("Gửi dữ liệu thành công!");
        clearForm();
    } catch (error) {
        console.error("Error:", error);
        alert("Lỗi kết nối. Vui lòng thử lại sau.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = "GỬI BÁO CÁO";
        overlay.classList.remove('show');
    }
}

function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.innerText = message;
    if (isError) {
        toast.classList.add('error');
    } else {
        toast.classList.remove('error');
    }
    
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}


// Global functions available to window
window.fetchTeams = fetchTeams;
window.onTeamChange = onTeamChange;
window.submitData = submitData;
window.closeMobileSelect = closeMobileSelect;

// Initialize UI
fetchTeams(); 
