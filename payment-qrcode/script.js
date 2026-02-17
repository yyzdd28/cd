// 初始化
document.addEventListener('DOMContentLoaded', function() {
    loadQRCodes();
    displayFirstQRCode();
});

// 本地存储 Key
const STORAGE_KEY = 'payment_qrcodes';

// 切换标签页
function switchTab(tab) {
    // 隐藏所有标签页
    document.querySelectorAll('.tab-content').forEach(el => {
        el.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(el => {
        el.classList.remove('active');
    });

    // 显示选中的标签页
    document.getElementById(tab + 'Tab').classList.add('active');
    event.target.classList.add('active');
}

// 添加收款码
function addQRCode() {
    const paymentType = document.getElementById('paymentType').value;
    const paymentValue = document.getElementById('paymentValue').value;
    const customLabel = document.getElementById('customLabel').value;
    const description = document.getElementById('description').value;

    if (!paymentValue.trim()) {
        alert('请输入收款信息！');
        return;
    }

    // 确定标签
    let label = customLabel;
    if (!label) {
        const labels = {
            'wechat': '微信支付',
            'alipay': '支付宝',
            'qq': 'QQ 钱包',
            'custom': '自定义'
        };
        label = labels[paymentType];
    }

    // 生成二维码
    const qrcodeId = Date.now();
    const qrcodeCanvas = document.createElement('canvas');
    
    new QRCode({
        canvas: qrcodeCanvas,
        text: paymentValue,
        width: 250,
        height: 250,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });

    // 转换为图片
    setTimeout(() => {
        const qrcodeImage = qrcodeCanvas.toDataURL('image/png');
        
        // 创建数据对象
        const qrcodeData = {
            id: qrcodeId,
            type: paymentType,
            value: paymentValue,
            label: label,
            description: description,
            image: qrcodeImage,
            createdAt: new Date().toLocaleString()
        };

        // 保存到本地存储
        let qrcodes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        qrcodes.unshift(qrcodeData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(qrcodes));

        // 重置表单
        document.getElementById('paymentType').value = 'wechat';
        document.getElementById('paymentValue').value = '';
        document.getElementById('customLabel').value = '';
        document.getElementById('description').value = '';
        updatePaymentTypeLabel();

        // 刷新列表
        loadQRCodes();
        displayFirstQRCode();

        alert('✨ 收款码添加成功！');
    }, 500);
}

// 加载收款码列表
function loadQRCodes() {
    const qrcodes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    const listContainer = document.getElementById('qrcodeList');

    if (qrcodes.length === 0) {
        listContainer.innerHTML = '<p class="empty-tip">暂无收款码，请先添加</p>';
        return;
    }

    listContainer.innerHTML = qrcodes.map(qrcode => `
        <div class="qrcode-item">
            <img src="${qrcode.image}" alt="${qrcode.label}">
            <div class="qrcode-item-label">${qrcode.label}</div>
            ${qrcode.description ? `<div class="qrcode-item-desc">${qrcode.description}</div>` : ''}
            <div class="qrcode-item-actions">
                <button class="item-btn btn-view" onclick="viewQRCode('${qrcode.id}')">
                    👁️ 查看
                </button>
                <button class="item-btn btn-delete" onclick="deleteQRCode('${qrcode.id}')">
                    🗑️ 删除
                </button>
            </div>
        </div>
    `).join('');
}

// 显示第一个收款码
function displayFirstQRCode() {
    const qrcodes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    if (qrcodes.length > 0) {
        viewQRCode(qrcodes[0].id);
    }
}

// 查看收款码
function viewQRCode(id) {
    const qrcodes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    const qrcode = qrcodes.find(q => q.id == id);

    if (!qrcode) return;

    const display = document.getElementById('qrcodeDisplay');
    const label = document.getElementById('qrcodeLabel');

    display.innerHTML = `<img src="${qrcode.image}" style="width: 100%; height: auto;">`;
    label.textContent = qrcode.label;
    
    if (qrcode.description) {
        label.textContent += ` - ${qrcode.description}`;
    }

    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 删除收款码
function deleteQRCode(id) {
    if (!confirm('确定要删除这个收款码吗？')) return;

    let qrcodes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    qrcodes = qrcodes.filter(q => q.id != id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(qrcodes));

    loadQRCodes();
    displayFirstQRCode();

    alert('✨ 收款码已删除');
}

// 下载二维码
function downloadQRCode() {
    const qrcodes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    if (qrcodes.length === 0) {
        alert('请先添加收款码！');
        return;
    }

    // 获取当前显示的二维码
    const display = document.getElementById('qrcodeDisplay');
    const img = display.querySelector('img');
    
    if (!img) {
        alert('暂无二维码可下载！');
        return;
    }

    const link = document.createElement('a');
    link.href = img.src;
    link.download = `payment-qrcode-${Date.now()}.png`;
    link.click();
}

// 更新支付方式标签
function updatePaymentTypeLabel() {
    const type = document.getElementById('paymentType').value;
    const labels = {
        'wechat': '微信支付',
        'alipay': '支付宝',
        'qq': 'QQ 钱包',
        'custom': '自定义'
    };
    
    // 更新下方的label显示（可选）
}