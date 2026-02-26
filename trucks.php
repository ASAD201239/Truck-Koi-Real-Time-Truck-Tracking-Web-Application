<?php
require_once 'init.php';
requireLogin();

$page_title = 'গাড়ি সমূহ — ' . SITE_NAME;
$page_title_short = 'গাড়ি সমূহ';
?>
<!DOCTYPE html>
<html lang="bn">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $page_title; ?></title>
    <link rel="stylesheet" href="pro-layout.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        .truck-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
            gap: 24px;
        }
        .truck-card-pro {
            background: #FFF;
            border-radius: 16px;
            padding: 24px;
            box-shadow: var(--shadow-sm);
            border: 1px solid #EEE;
            transition: transform 0.2s, box-shadow 0.2s;
            position: relative;
            overflow: hidden;
        }
        .truck-card-pro:hover { transform: translateY(-5px); box-shadow: var(--shadow-md); }
        .truck-badge {
            position: absolute;
            top: 20px; right: 20px;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
        }
        .badge-running { background: rgba(76,175,80,0.1); color: #4CAF50; }
        .badge-idle    { background: rgba(255,152,0,0.1);  color: #FF9800; }
        .badge-stopped { background: rgba(244,67,54,0.1);  color: #F44336; }

        .truck-icon-circle {
            width: 50px; height: 50px;
            background: #F5F5F5;
            border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font-size: 20px; color: var(--primary-red);
            margin-bottom: 16px;
            overflow: hidden;
        }
        .details-list  { list-style: none; margin-top: 20px; padding-top: 20px; border-top: 1px solid #F5F5F5; }
        .details-item  { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; }
        .details-label { color: var(--text-muted); }
        .details-value { font-weight: 600; }

        .card-actions { display: flex; gap: 10px; margin-top: 20px; flex-wrap: wrap; }
        .btn-action {
            flex: 1; min-width: 80px;
            padding: 9px 10px;
            border-radius: 8px;
            border: 1px solid #EEE;
            background: #FFF;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            display: flex; align-items: center; justify-content: center;
            gap: 6px;
            transition: all 0.2s;
        }
        .btn-action:hover { background: #F9F9F9; border-color: #DDD; }
        .btn-track   { background: var(--primary-red-light); color: var(--primary-red); border: none; }
        .btn-track:hover { background: #fee2e7; }
        .btn-assign  { color: #3B82F6; border-color: #DBEAFE; background: #EFF6FF; }
        .btn-assign:hover { background: #DBEAFE; }
        .btn-unassign { color: #F59E0B; border-color: #FEF3C7; background: #FFFBEB; }
        .btn-unassign:hover { background: #FEF3C7; }

        /* Modal backdrop */
        .modal-backdrop {
            display: none;
            position: fixed; z-index: 2000;
            left: 0; top: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.5);
            align-items: center; justify-content: center;
            backdrop-filter: blur(4px);
        }
        .modal-box {
            background: #FFF;
            border-radius: 18px;
            padding: 32px;
            width: 90%;
            max-width: 480px;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
        }
        .modal-close { cursor: pointer; font-size: 24px; color: #BBB; background: none; border: none; }
        .modal-close:hover { color: #666; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-field { margin-bottom: 16px; }
        .form-field label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; color: #555; }
        .form-input {
            width: 100%;
            padding: 10px 12px;
            border: 1.5px solid #E5E7EB;
            border-radius: 8px;
            font-size: 14px;
            transition: border-color 0.2s;
            box-sizing: border-box;
        }
        .form-input:focus { outline: none; border-color: var(--primary-red); }

        .truck-photo-preview {
            width: 80px; height: 80px;
            border-radius: 12px;
            background: #F5F5F5;
            display: flex; align-items: center; justify-content: center;
            overflow: hidden;
            border: 2px solid var(--primary-red-light);
            flex-shrink: 0;
        }
        .empty-state {
            grid-column: 1 / -1;
            text-align: center;
            padding: 60px;
            background: #FFF;
            border-radius: 16px;
            border: 1px solid #EEE;
        }
        .spinner { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
    </style>
</head>
<body>
    <div class="pro-layout">
        <?php include 'includes/sidebar.php'; ?>

        <main class="pro-content">
            <?php include 'includes/header_pro.php'; ?>

            <div class="pro-container">
                <div class="truck-list-header" style="margin-bottom: 32px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
                    <div>
                        <h1 style="font-size: 28px; margin-bottom: 8px;">আপনার গাড়ি সমূহ</h1>
                        <p style="color: var(--text-muted);" id="truckCount">লোড হচ্ছে...</p>
                    </div>
                    <button class="btn-pro btn-pro-primary" onclick="openAddTruckModal()">
                        <i class="fas fa-plus"></i> নতুন গাড়ি যোগ করুন
                    </button>
                </div>

                <div class="truck-grid" id="truckGrid">
                    <div class="empty-state">
                        <i class="fas fa-spinner fa-spin" style="font-size:40px; color:#CCC; margin-bottom:16px;"></i>
                        <p style="color:var(--text-muted);">লোড হচ্ছে...</p>
                    </div>
                </div>
            </div>

            <?php include 'includes/footer_pro.php'; ?>
        </main>
    </div>

    <!-- ═══ ADD TRUCK MODAL ═══════════════════════════════════════════════════ -->
    <div id="addTruckModal" class="modal-backdrop">
        <div class="modal-box">
            <div class="modal-header">
                <h3 style="font-size: 20px;">নতুন গাড়ি যোগ করুন</h3>
                <button class="modal-close" onclick="closeAddTruckModal()">&times;</button>
            </div>

            <form id="addTruckForm" onsubmit="handleAddTruck(event)" enctype="multipart/form-data">
                <!-- Photo -->
                <div style="display:flex; align-items:center; gap:20px; margin-bottom:20px;">
                    <div class="truck-photo-preview" id="truckPhotoPreview">
                        <i class="fas fa-truck" style="font-size:28px; color:var(--primary-red);"></i>
                    </div>
                    <div>
                        <label for="truck_photo_input" class="btn-pro" style="background:#F5F5F5; color:var(--text-main); font-size:13px; cursor:pointer;">
                            <i class="fas fa-camera"></i> ছবি যোগ করুন
                        </label>
                        <input type="file" id="truck_photo_input" name="truck_photo" style="display:none;" accept="image/*" onchange="previewTruckPhoto(this)">
                        <p style="font-size:11px; color:var(--text-muted); margin-top:6px;">JPG/PNG/WEBP (সর্বোচ্চ ২ MB)</p>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-field">
                        <label>গাড়ির নাম <span style="color:red;">*</span></label>
                        <input type="text" name="name" class="form-input" required placeholder="যেমন: গাড়ি ১">
                    </div>
                    <div class="form-field">
                        <label>প্লেট নম্বর <span style="color:red;">*</span></label>
                        <input type="text" name="plate_number" class="form-input" required placeholder="যেমন: ঢাকা-মেট্রো-১২৩৪">
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-field">
                        <label>ব্র্যান্ড</label>
                        <input type="text" name="brand" class="form-input" placeholder="যেমন: Isuzu">
                    </div>
                    <div class="form-field">
                        <label>GPS ডিভাইস ID</label>
                        <input type="text" name="device_id" class="form-input" placeholder="ঐচ্ছিক">
                    </div>
                </div>

                <button type="submit" id="addTruckBtn" class="btn-pro btn-pro-primary" style="width:100%; justify-content:center; padding:14px; margin-top:8px;">
                    <i class="fas fa-plus"></i> গাড়ি সংরক্ষণ করুন
                </button>
            </form>
        </div>
    </div>

    <!-- ═══ ASSIGN DRIVER MODAL ═══════════════════════════════════════════════ -->
    <div id="assignModal" class="modal-backdrop">
        <div class="modal-box" style="max-width:400px;">
            <div class="modal-header">
                <h3 style="font-size: 20px;">ড্রাইভার নিযুক্ত করুন</h3>
                <button class="modal-close" onclick="closeAssignModal()">&times;</button>
            </div>
            <p id="assignTruckInfo" style="margin-bottom:16px; font-weight:600; color:var(--text-muted);"></p>

            <form id="assignForm" onsubmit="handleAssignSubmit(event)">
                <input type="hidden" id="assignTruckId">
                <div class="form-field" style="margin-bottom:24px;">
                    <label style="display:block; font-size:13px; font-weight:600; margin-bottom:6px;">ফ্রি ড্রাইভার নির্বাচন করুন</label>
                    <select id="free_driver_id" class="form-input" required>
                        <!-- Loaded via Ajax -->
                    </select>
                </div>
                <button type="submit" class="btn-pro btn-pro-primary" style="width:100%; justify-content:center; padding:14px;">
                    <i class="fas fa-user-check"></i> নিযুক্ত করুন
                </button>
            </form>
        </div>
    </div>

    <script>
        // ── Fetch & Render Trucks ─────────────────────────────────────────────
        async function fetchTrucks() {
            const res = await fetch('api/truck_api.php');
            const result = await res.json();
            if (result.success) renderTrucks(result.data);
        }

        function statusLabel(s) {
            if (s === 'running') return ['চলমান', 'running'];
            if (s === 'idle')    return ['অলস',   'idle'];
            return ['বন্ধ', 'stopped'];
        }

        function renderTrucks(trucks) {
            const grid = document.getElementById('truckGrid');
            const count = document.getElementById('truckCount');
            count.textContent = `আপনার ফ্লিটে মোট ${trucks.length}টি গাড়ি রয়েছে`;

            if (trucks.length === 0) {
                grid.innerHTML = `<div class="empty-state">
                    <i class="fas fa-truck-loading" style="font-size:60px; color:#EEE; margin-bottom:24px; display:block;"></i>
                    <h3>কোনো গাড়ি পাওয়া যায়নি</h3>
                    <p style="color:var(--text-muted); margin:12px 0 24px;">আপনার ফ্লিটে কোনো গাড়ি যুক্ত করা নেই।</p>
                    <button onclick="openAddTruckModal()" class="btn-pro btn-pro-primary"><i class="fas fa-plus"></i> নতুন গাড়ি যোগ করুন</button>
                </div>`;
                return;
            }

            grid.innerHTML = trucks.map(t => {
                const [label, cls] = statusLabel(t.status);
                const driverName  = t.driver_name || null;
                const photoHtml   = t.truck_image
                    ? `<img src="${t.truck_image}" style="width:100%; height:100%; object-fit:cover;">`
                    : `<i class="fas fa-truck"></i>`;

                const assignBtn = !driverName
                    ? `<button onclick="openAssignModal(${t.id}, '${escHtml(t.name)}')" class="btn-action btn-assign">
                           <i class="fas fa-user-plus"></i> নিযুক্ত
                       </button>`
                    : `<button onclick="unassignDriver(${t.id})" class="btn-action btn-unassign">
                           <i class="fas fa-user-minus"></i> বাতিল
                       </button>`;

                return `<div class="truck-card-pro" id="truck-card-${t.id}">
                    <span class="truck-badge badge-${cls}">${label}</span>

                    <div class="truck-icon-circle">${photoHtml}</div>

                    <h3 style="font-size:18px; margin-bottom:4px;">${escHtml(t.name)}</h3>
                    <p style="color:var(--text-muted); font-size:14px; font-weight:600;">${escHtml(t.plate_number)}</p>

                    <ul class="details-list">
                        <li class="details-item">
                            <span class="details-label">ব্র্যান্ড</span>
                            <span class="details-value">${escHtml(t.brand || 'অজানা')}</span>
                        </li>
                        <li class="details-item">
                            <span class="details-label">চালক</span>
                            <span class="details-value" id="driver-label-${t.id}">${driverName ? escHtml(driverName) : '<span style="color:#F59E0B;">চালক নেই</span>'}</span>
                        </li>
                        <li class="details-item">
                            <span class="details-label">ডিভাইস ID</span>
                            <span class="details-value">${escHtml(t.gps_device_id || 'সংযুক্ত নয়')}</span>
                        </li>
                        <li class="details-item">
                            <span class="details-label">অবস্থান</span>
                            <span class="details-value" style="font-size:12px; max-width:150px; text-align:right; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(t.location || 'অজানা')}</span>
                        </li>
                    </ul>

                    <div class="card-actions">
                        <a href="index.php?truck=${t.id}" class="btn-action btn-track">
                            <i class="fas fa-map-marker-alt"></i> ট্র্যাক
                        </a>
                        ${assignBtn}
                    </div>
                </div>`;
            }).join('');
        }

        function escHtml(str) {
            return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
        }

        // ── Add Truck Modal ───────────────────────────────────────────────────
        function openAddTruckModal() {
            document.getElementById('addTruckForm').reset();
            document.getElementById('truckPhotoPreview').innerHTML = '<i class="fas fa-truck" style="font-size:28px; color:var(--primary-red);"></i>';
            document.getElementById('addTruckModal').style.display = 'flex';
        }
        function closeAddTruckModal() {
            document.getElementById('addTruckModal').style.display = 'none';
        }

        function previewTruckPhoto(input) {
            if (input.files && input.files[0]) {
                const reader = new FileReader();
                reader.onload = e => {
                    document.getElementById('truckPhotoPreview').innerHTML = `<img src="${e.target.result}" style="width:100%; height:100%; object-fit:cover;">`;
                };
                reader.readAsDataURL(input.files[0]);
            }
        }

        async function handleAddTruck(e) {
            e.preventDefault();
            const btn = document.getElementById('addTruckBtn');
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> সংরক্ষণ হচ্ছে...';

            const formData = new FormData(e.target);
            formData.append('action', 'add');

            const res = await fetch('api/truck_api.php', { method: 'POST', body: formData });
            const result = await res.json();

            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-plus"></i> গাড়ি সংরক্ষণ করুন';

            if (result.success) {
                closeAddTruckModal();
                showToast('✅ ' + result.message);
                fetchTrucks();
            } else {
                showToast('❌ ' + result.message, true);
            }
        }

        // ── Assign Modal ──────────────────────────────────────────────────────
        async function openAssignModal(truckId, truckName) {
            document.getElementById('assignTruckId').value = truckId;
            document.getElementById('assignTruckInfo').textContent = 'গাড়ি: ' + truckName;

            const select = document.getElementById('free_driver_id');
            select.innerHTML = '<option value="">লোড হচ্ছে...</option>';
            document.getElementById('assignModal').style.display = 'flex';

            const res = await fetch('api/driver_api.php?action=get_free');
            const result = await res.json();

            if (result.success) {
                if (result.data.length === 0) {
                    select.innerHTML = '<option value="">কোনো ফ্রি ড্রাইভার নেই</option>';
                } else {
                    select.innerHTML = '<option value="">ড্রাইভার বেছে নিন...</option>' +
                        result.data.map(d => `<option value="${d.id}">${escHtml(d.driver_name)} (${escHtml(d.phone_number)})</option>`).join('');
                }
            }
        }
        function closeAssignModal() {
            document.getElementById('assignModal').style.display = 'none';
        }

        async function handleAssignSubmit(e) {
            e.preventDefault();
            const truckId  = document.getElementById('assignTruckId').value;
            const driverId = document.getElementById('free_driver_id').value;
            if (!driverId) { showToast('❌ অনুগ্রহ করে একজন ড্রাইভার নির্বাচন করুন', true); return; }

            const res = await fetch('api/assign_driver.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ truck_id: truckId, driver_id: driverId })
            });
            const result = await res.json();
            if (result.success) {
                closeAssignModal();
                showToast('✅ ' + result.message);
                fetchTrucks();
            } else {
                showToast('❌ ' + result.message, true);
            }
        }

        // ── Unassign ──────────────────────────────────────────────────────────
        async function unassignDriver(truckId) {
            if (!confirm('এই গাড়ির ড্রাইভার নিযুক্তি বাতিল করবেন?')) return;
            const res = await fetch('api/assign_driver.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'unassign', truck_id: truckId })
            });
            const result = await res.json();
            if (result.success) {
                showToast('✅ ' + result.message);
                fetchTrucks();
            } else {
                showToast('❌ ' + result.message, true);
            }
        }

        // ── Toast ─────────────────────────────────────────────────────────────
        function showToast(msg, isError = false) {
            let t = document.getElementById('toast');
            if (!t) {
                t = document.createElement('div');
                t.id = 'toast';
                t.style.cssText = 'position:fixed;bottom:30px;right:30px;padding:14px 22px;border-radius:12px;font-size:14px;font-weight:600;z-index:9999;box-shadow:0 8px 30px rgba(0,0,0,0.15);transition:opacity 0.4s;';
                document.body.appendChild(t);
            }
            t.textContent = msg;
            t.style.background = isError ? '#FEE2E2' : '#DCFCE7';
            t.style.color      = isError ? '#DC2626'  : '#166534';
            t.style.opacity    = '1';
            clearTimeout(t._timer);
            t._timer = setTimeout(() => { t.style.opacity = '0'; }, 3000);
        }

        // Close modals on backdrop click
        document.getElementById('addTruckModal').addEventListener('click', function(e) {
            if (e.target === this) closeAddTruckModal();
        });
        document.getElementById('assignModal').addEventListener('click', function(e) {
            if (e.target === this) closeAssignModal();
        });

        fetchTrucks();
    </script>
</body>
</html>
