<?php
require_once 'init.php';
requireLogin();

$page_title = 'ট্রিপ ও আয়-ব্যয় — ' . SITE_NAME;
$page_title_short = 'ট্রিপ ও আয়-ব্যয়';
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
        /* ════════════════════════════
           STATS GRID
        ════════════════════════════ */
        .finance-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 20px;
            margin-bottom: 32px;
        }
        .finance-card {
            padding: 22px 24px;
            border-radius: 20px;
            background: #FFF;
            box-shadow: var(--shadow-sm);
            border: 1px solid #F0F0F0;
            display: flex;
            align-items: center;
            gap: 18px;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .finance-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
        .finance-icon {
            width: 52px; height: 52px; border-radius: 14px;
            display: flex; align-items: center; justify-content: center; font-size: 22px;
            flex-shrink: 0;
        }
        .ic-green  { color: #10B981; background: #ECFDF5; }
        .ic-blue   { color: #0284C7; background: #E0F2FE; }
        .ic-amber  { color: #D97706; background: #FFFBEB; }
        .ic-purple { color: #7C3AED; background: #F5F3FF; }
        .ic-red    { color: #E11D48; background: #FFF1F2; }

        .finance-label { font-size: 12px; color: var(--text-muted); font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.4px; }
        .finance-value { font-size: 22px; font-weight: 800; color: var(--text-main); line-height: 1.1; }
        .finance-value.neg { color: #E11D48; }

        /* ════════════════════════════
           TOOLBAR
        ════════════════════════════ */
        .trips-toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            margin-bottom: 24px;
        }
        .toolbar-left h2 { font-size: 20px; margin: 0 0 4px; }
        .toolbar-left p  { font-size: 13px; color: var(--text-muted); margin: 0; }

        .toolbar-right { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }

        .month-select {
            padding: 10px 14px;
            border: 1.5px solid #E2E8F0;
            border-radius: 10px;
            font-family: inherit;
            font-size: 14px;
            font-weight: 600;
            color: var(--text-main);
            background: #F8FAFC;
            cursor: pointer;
            transition: border-color 0.2s;
        }
        .month-select:focus { outline: none; border-color: var(--primary-red); }

        /* ════════════════════════════
           TABLE
        ════════════════════════════ */
        .trip-table { width: 100%; border-collapse: collapse; }
        .trip-table th {
            padding: 14px 12px;
            font-weight: 700; color: var(--text-muted); font-size: 11px;
            text-transform: uppercase; letter-spacing: 0.5px;
            border-bottom: 2px solid #F1F5F9; white-space: nowrap;
        }
        .trip-table td { padding: 14px 12px; vertical-align: middle; border-bottom: 1px solid #F8FAFC; }
        .trip-table tbody tr:hover { background: #FAFBFF; }
        .trip-table tbody tr:last-child td { border-bottom: none; }

        .rev-badge {
            padding: 5px 10px; border-radius: 7px;
            font-size: 12px; font-weight: 700; white-space: nowrap;
        }
        .rev-plus { background: #ECFDF5; color: #059669; }
        .rev-neg  { background: #FFF1F2; color: #E11D48; }
        .rev-zero { background: #F1F5F9; color: #64748B; }

        .amount-cell { font-weight: 700; font-size: 13px; white-space: nowrap; }

        /* ════════════════════════════
           MODAL BASE
        ════════════════════════════ */
        .modal-overlay {
            display: none; position: fixed; z-index: 2000;
            left: 0; top: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.45);
            align-items: center; justify-content: center;
            backdrop-filter: blur(4px);
        }
        .modal-overlay.open { display: flex; }
        .modal-box {
            background: #FFF; border-radius: 24px;
            padding: 36px 40px; width: 90%; max-width: 620px;
            max-height: 90vh; overflow-y: auto;
            box-shadow: 0 24px 48px rgba(0,0,0,0.15);
            animation: pop-in 0.25s cubic-bezier(0.34,1.56,0.64,1);
        }
        @keyframes pop-in {
            from { transform: scale(0.9); opacity: 0; }
            to   { transform: scale(1);   opacity: 1; }
        }
        .modal-header {
            display: flex; justify-content: space-between; align-items: center;
            margin-bottom: 28px;
        }
        .modal-title { font-size: 22px; font-weight: 800; }
        .modal-close {
            width: 36px; height: 36px; border-radius: 50%; border: none;
            background: #F1F5F9; cursor: pointer; font-size: 18px;
            display: flex; align-items: center; justify-content: center;
            color: #64748B; transition: background 0.2s;
        }
        .modal-close:hover { background: #E2E8F0; }

        /* ════════════════════════════
           FORM STYLES
        ════════════════════════════ */
        .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 500px) { .form-grid-2 { grid-template-columns: 1fr; } }
        .form-group { margin-bottom: 0; }
        .form-label { display: block; margin-bottom: 7px; font-weight: 600; font-size: 13px; color: #475569; }
        .form-input {
            width: 100%; padding: 11px 14px;
            border: 1.5px solid #E2E8F0; border-radius: 10px;
            font-family: inherit; font-size: 14px;
            transition: all 0.2s; box-sizing: border-box;
            background: #fff; color: var(--text-main);
        }
        .form-input:focus { border-color: var(--primary-red); outline: none; box-shadow: 0 0 0 3px rgba(220, 20, 60, 0.08); }
        select.form-input { cursor: pointer; }

        /* ════════════════════════════
           REVENUE PREVIEW
        ════════════════════════════ */
        .revenue-preview {
            margin-top: 20px; padding: 18px 20px;
            border-radius: 14px; background: linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 100%);
            border: 1.5px solid #BBF7D0;
        }
        .revenue-preview.loss {
            background: linear-gradient(135deg, #FFF1F2 0%, #FEF2F2 100%);
            border-color: #FECACA;
        }
        .preview-label { font-size: 12px; font-weight: 600; color: #64748B; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px; }
        .preview-breakdown { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
        .preview-item { text-align: center; }
        .preview-item .p-val { font-size: 18px; font-weight: 800; }
        .preview-item .p-lbl { font-size: 11px; color: #64748B; font-weight: 600; margin-top: 2px; }
        .preview-net .p-val { font-size: 22px; color: #059669; }
        .preview-net.loss .p-val { color: #E11D48; }
        .preview-divider { font-size: 20px; color: #CBD5E1; font-weight: 300; }

        /* ════════════════════════════
           TOAST
        ════════════════════════════ */
        .toast-container {
            position: fixed; top: 24px; right: 24px; z-index: 9999;
            display: flex; flex-direction: column; gap: 10px;
        }
        .toast {
            background: #FFF; padding: 14px 20px; border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.12);
            border-left: 4px solid var(--primary-red);
            display: flex; align-items: center; gap: 10px;
            font-weight: 600; animation: slideIn 0.3s ease-out; min-width: 280px;
        }
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to   { transform: translateX(0);    opacity: 1; }
        }
        .toast.success { border-left-color: #10B981; }
        .toast.error   { border-left-color: #EF4444; }
        .toast i { font-size: 16px; }
        .toast.success i { color: #10B981; }
        .toast.error   i { color: #EF4444; }

        /* ════════════════════════════
           EMPTY STATE
        ════════════════════════════ */
        .empty-state {
            text-align: center; padding: 60px 20px; color: var(--text-muted);
        }
        .empty-state i { font-size: 48px; margin-bottom: 16px; opacity: 0.3; }
        .empty-state p { font-size: 15px; }

        /* ════════════════════════════
           BUTTONS
        ════════════════════════════ */
        .btn-create {
            display: inline-flex; align-items: center; gap: 8px;
            padding: 10px 20px; border-radius: 10px; border: none; cursor: pointer;
            font-family: inherit; font-size: 14px; font-weight: 600;
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            color: #FFF; box-shadow: 0 4px 12px rgba(16,185,129,0.25);
            transition: all 0.2s;
        }
        .btn-create:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(16,185,129,0.35); }

        .btn-refresh {
            display: inline-flex; align-items: center; gap: 8px;
            padding: 10px 16px; border-radius: 10px; border: 1.5px solid #E2E8F0; cursor: pointer;
            font-family: inherit; font-size: 14px; font-weight: 600;
            background: #F8FAFC; color: var(--text-main); transition: all 0.2s;
        }
        .btn-refresh:hover { border-color: #CBD5E1; background: #F1F5F9; }

        .loading-spinner {
            display: inline-block; width: 16px; height: 16px;
            border: 2px solid #E2E8F0; border-top-color: var(--primary-red);
            border-radius: 50%; animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
    </style>
</head>
<body>
    <div class="pro-layout">
        <?php include 'includes/sidebar.php'; ?>

        <main class="pro-content">
            <?php include 'includes/header_pro.php'; ?>

            <div class="pro-container">
                <!-- Page Header -->
                <div class="welcome-header" style="margin-bottom: 28px;">
                    <h1 style="font-size: 26px; margin-bottom: 6px;">ট্রিপ ও আয়-ব্যয় ট্র্যাকার</h1>
                    <p style="color: var(--text-muted);">আপনার ব্যবসার প্রতিটি ট্রিপের খরচ ও আয় পরিচালনা করুন</p>
                </div>

                <!-- Finance Stats -->
                <div class="finance-grid" id="statsGrid">
                    <div class="finance-card">
                        <div class="finance-icon ic-green"><i class="fas fa-calendar-day"></i></div>
                        <div>
                            <div class="finance-label">আজকের নিট লাভ</div>
                            <div class="finance-value" id="todayProfit">৳ ০</div>
                        </div>
                    </div>
                    <div class="finance-card">
                        <div class="finance-icon ic-blue"><i class="fas fa-money-bill-wave"></i></div>
                        <div>
                            <div class="finance-label" id="incomeLabel">মোট আয়</div>
                            <div class="finance-value" id="totalIncome">৳ ০</div>
                        </div>
                    </div>
                    <div class="finance-card">
                        <div class="finance-icon ic-amber"><i class="fas fa-receipt"></i></div>
                        <div>
                            <div class="finance-label" id="expenseLabel">মোট খরচ</div>
                            <div class="finance-value" id="totalExpense">৳ ০</div>
                        </div>
                    </div>
                    <div class="finance-card">
                        <div class="finance-icon ic-purple"><i class="fas fa-chart-line"></i></div>
                        <div>
                            <div class="finance-label" id="revenueLabel">নিট লাভ</div>
                            <div class="finance-value" id="totalRevenue">৳ ০</div>
                        </div>
                    </div>
                </div>

                <!-- Trips Card -->
                <div class="pro-card">
                    <div class="trips-toolbar">
                        <div class="toolbar-left">
                            <h2>ট্রিপ তালিকা</h2>
                            <p id="tripCountText"><span class="loading-spinner"></span></p>
                        </div>
                        <div class="toolbar-right">
                            <!-- Month Selector -->
                            <select class="month-select" id="monthSelect" onchange="onMonthChange()">
                                <option value="">সর্বশেষ ৩০ দিন</option>
                            </select>
                            <!-- Refresh -->
                            <button class="btn-refresh" onclick="loadAll()">
                                <i class="fas fa-sync-alt"></i> রিফ্রেশ
                            </button>
                            <!-- Create Trip -->
                            <button class="btn-create" onclick="openCreateModal()">
                                <i class="fas fa-plus"></i> নতুন ট্রিপ যোগ করুন
                            </button>
                        </div>
                    </div>

                    <div style="overflow-x: auto;">
                        <table class="trip-table">
                            <thead>
                                <tr style="text-align: left;">
                                    <th>ট্রাক ও তারিখ</th>
                                    <th>রুট</th>
                                    <th>ভাড়া (আয়)</th>
                                    <th>জ্বালানি</th>
                                    <th>ড্রাইভার</th>
                                    <th>হেল্পার</th>
                                    <th>টোল</th>
                                    <th>মোট খরচ</th>
                                    <th>নিট লাভ</th>
                                    <th style="text-align:right;">অ্যাকশন</th>
                                </tr>
                            </thead>
                            <tbody id="tripTableBody">
                                <tr><td colspan="10" class="empty-state"><span class="loading-spinner"></span></td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div id="toastContainer" class="toast-container"></div>
            <?php include 'includes/footer_pro.php'; ?>
        </main>
    </div>

    <!-- ═══════════════════════════════════════════
         CREATE TRIP MODAL
    ═══════════════════════════════════════════ -->
    <div id="createModal" class="modal-overlay" onclick="if(event.target===this) closeCreateModal()">
        <div class="modal-box">
            <div class="modal-header">
                <div class="modal-title"><i class="fas fa-route" style="color:#10B981;margin-right:10px;"></i>নতুন ট্রিপ যোগ করুন</div>
                <button class="modal-close" onclick="closeCreateModal()">✕</button>
            </div>

            <form id="createTripForm" onsubmit="handleCreateSubmit(event)">
                <!-- Row 1: Truck + Date -->
                <div class="form-grid-2" style="margin-bottom:16px;">
                    <div class="form-group">
                        <label class="form-label"><i class="fas fa-truck" style="margin-right:6px;color:#0284C7;"></i>গাড়ি নির্বাচন করুন</label>
                        <select id="c_truck" class="form-input" required>
                            <option value="">— গাড়ি বেছে নিন —</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label"><i class="fas fa-calendar-alt" style="margin-right:6px;color:#7C3AED;"></i>ট্রিপের তারিখ</label>
                        <input type="date" id="c_date" class="form-input" required>
                    </div>
                </div>

                <!-- Row 2: From + To -->
                <div class="form-grid-2" style="margin-bottom:16px;">
                    <div class="form-group">
                        <label class="form-label"><i class="fas fa-map-marker-alt" style="margin-right:6px;color:#10B981;"></i>কোথা থেকে</label>
                        <input type="text" id="c_from" class="form-input" placeholder="যাত্রার স্থান" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label"><i class="fas fa-flag-checkered" style="margin-right:6px;color:#E11D48;"></i>কোথায়</label>
                        <input type="text" id="c_to" class="form-input" placeholder="গন্তব্য" required>
                    </div>
                </div>

                <!-- Divider -->
                <div style="border-top:1.5px dashed #E2E8F0; margin: 20px 0; position:relative;">
                    <span style="position:absolute;top:-11px;left:50%;transform:translateX(-50%);background:#fff;padding:0 12px;font-size:12px;color:#94A3B8;font-weight:600;">আর্থিক বিবরণ</span>
                </div>

                <!-- Row 3: Rent + Fuel -->
                <div class="form-grid-2" style="margin-bottom:16px;">
                    <div class="form-group">
                        <label class="form-label"><i class="fas fa-hand-holding-usd" style="margin-right:6px;color:#059669;"></i>ভাড়া / আয় (৳)</label>
                        <input type="number" id="c_rent" class="form-input" placeholder="০.০০" step="0.01" min="0" oninput="updatePreview()">
                    </div>
                    <div class="form-group">
                        <label class="form-label"><i class="fas fa-gas-pump" style="margin-right:6px;color:#D97706;"></i>জ্বালানি খরচ (৳)</label>
                        <input type="number" id="c_fuel" class="form-input" placeholder="০.০০" step="0.01" min="0" oninput="updatePreview()">
                    </div>
                </div>

                <!-- Row 4: Driver + Helper -->
                <div class="form-grid-2" style="margin-bottom:16px;">
                    <div class="form-group">
                        <label class="form-label"><i class="fas fa-user-tie" style="margin-right:6px;color:#7C3AED;"></i>ড্রাইভার ফি (৳)</label>
                        <input type="number" id="c_driver" class="form-input" placeholder="০.০০" step="0.01" min="0" oninput="updatePreview()">
                    </div>
                    <div class="form-group">
                        <label class="form-label"><i class="fas fa-user" style="margin-right:6px;color:#0284C7;"></i>হেল্পার ফি (৳)</label>
                        <input type="number" id="c_helper" class="form-input" placeholder="০.০০" step="0.01" min="0" oninput="updatePreview()">
                    </div>
                </div>

                <!-- Row 5: Toll -->
                <div style="margin-bottom:20px;">
                    <div class="form-group">
                        <label class="form-label"><i class="fas fa-road" style="margin-right:6px;color:#E11D48;"></i>টোল ফি (৳)</label>
                        <input type="number" id="c_toll" class="form-input" placeholder="০.০০" step="0.01" min="0" oninput="updatePreview()">
                    </div>
                </div>

                <!-- Revenue Preview -->
                <div class="revenue-preview" id="revenuePreview">
                    <div class="preview-label"><i class="fas fa-calculator" style="margin-right:6px;"></i>রাজস্ব পূর্বদর্শন</div>
                    <div class="preview-breakdown">
                        <div class="preview-item">
                            <div class="p-val ic-green" id="prev_income" style="color:#059669;">৳ ০</div>
                            <div class="p-lbl">মোট আয়</div>
                        </div>
                        <div class="preview-divider">−</div>
                        <div class="preview-item">
                            <div class="p-val" id="prev_expense" style="color:#D97706;">৳ ০</div>
                            <div class="p-lbl">মোট খরচ</div>
                        </div>
                        <div class="preview-divider">=</div>
                        <div class="preview-item preview-net" id="prev_net_wrapper">
                            <div class="p-val" id="prev_net">৳ ০</div>
                            <div class="p-lbl">নিট লাভ</div>
                        </div>
                    </div>
                </div>

                <button type="submit" id="createSubmitBtn" class="btn-pro btn-pro-primary" style="width:100%;justify-content:center;padding:15px;font-weight:700;font-size:16px;margin-top:24px;">
                    <i class="fas fa-save"></i> ট্রিপ সংরক্ষণ করুন
                </button>
            </form>
        </div>
    </div>

    <!-- ═══════════════════════════════════════════
         EDIT FINANCE MODAL
    ═══════════════════════════════════════════ -->
    <div id="financeModal" class="modal-overlay" onclick="if(event.target===this) closeFinanceModal()">
        <div class="modal-box" style="max-width:520px;">
            <div class="modal-header">
                <div class="modal-title"><i class="fas fa-calculator" style="color:#7C3AED;margin-right:10px;"></i>হিসাব সম্পাদনা</div>
                <button class="modal-close" onclick="closeFinanceModal()">✕</button>
            </div>

            <form id="financeForm" onsubmit="handleFinanceSubmit(event)">
                <input type="hidden" id="modalJourneyId">

                <div class="form-grid-2" style="margin-bottom:16px;">
                    <div class="form-group">
                        <label class="form-label">ভাড়া / আয় (৳)</label>
                        <input type="number" id="f_rent" class="form-input" placeholder="৳ ০.০০" required step="0.01" oninput="updateFinancePreview()">
                    </div>
                    <div class="form-group">
                        <label class="form-label">জ্বালানি খরচ (৳)</label>
                        <input type="number" id="f_fuel" class="form-input" placeholder="৳ ০.০০" required step="0.01" oninput="updateFinancePreview()">
                    </div>
                </div>
                <div class="form-grid-2" style="margin-bottom:16px;">
                    <div class="form-group">
                        <label class="form-label">ড্রাইভার ফি (৳)</label>
                        <input type="number" id="f_driver" class="form-input" placeholder="৳ ০.০০" required step="0.01" oninput="updateFinancePreview()">
                    </div>
                    <div class="form-group">
                        <label class="form-label">হেল্পার ফি (৳)</label>
                        <input type="number" id="f_helper" class="form-input" placeholder="৳ ০.০০" required step="0.01" oninput="updateFinancePreview()">
                    </div>
                </div>
                <div style="margin-bottom:20px;">
                    <div class="form-group">
                        <label class="form-label">টোল ফি (৳)</label>
                        <input type="number" id="f_toll" class="form-input" placeholder="৳ ০.০০" required step="0.01" oninput="updateFinancePreview()">
                    </div>
                </div>

                <div class="revenue-preview" id="financePreview" style="margin-bottom:24px;">
                    <div class="preview-label"><i class="fas fa-calculator" style="margin-right:6px;"></i>হালনাগাদ হিসাব</div>
                    <div class="preview-breakdown">
                        <div class="preview-item">
                            <div class="p-val" id="fp_income" style="color:#059669;">৳ ০</div>
                            <div class="p-lbl">মোট আয়</div>
                        </div>
                        <div class="preview-divider">−</div>
                        <div class="preview-item">
                            <div class="p-val" id="fp_expense" style="color:#D97706;">৳ ০</div>
                            <div class="p-lbl">মোট খরচ</div>
                        </div>
                        <div class="preview-divider">=</div>
                        <div class="preview-item preview-net" id="fp_net_wrapper">
                            <div class="p-val" id="fp_net">৳ ০</div>
                            <div class="p-lbl">নিট লাভ</div>
                        </div>
                    </div>
                </div>

                <button type="submit" class="btn-pro btn-pro-primary" style="width:100%;justify-content:center;padding:15px;font-weight:700;font-size:16px;">
                    <i class="fas fa-save"></i> হিসাব সংরক্ষণ করুন
                </button>
            </form>
        </div>
    </div>

    <script>
    /* ════════════════════════════════════════════
       STATE
    ════════════════════════════════════════════ */
    let truckList = [];

    /* ════════════════════════════════════════════
       MONTH SELECTOR — build last 18 months
    ════════════════════════════════════════════ */
    function buildMonthOptions() {
        const sel = document.getElementById('monthSelect');
        const now = new Date();
        const bnMonths = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
        for (let i = 0; i < 18; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const val = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
            const label = `${bnMonths[d.getMonth()]} ${d.getFullYear()}`;
            const opt = document.createElement('option');
            opt.value = val;
            opt.textContent = label;
            if (i === 0) opt.selected = true; // default: current month
            sel.appendChild(opt);
        }
    }

    function onMonthChange() { loadAll(); }

    function getSelectedMonth() { return document.getElementById('monthSelect').value; }

    function updateStatLabels(month) {
        const bnMonths = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
        let label;
        if (!month) {
            label = 'শেষ ৩০ দিন';
        } else {
            const parts = month.split('-');
            label = bnMonths[parseInt(parts[1])-1] + ' ' + parts[0];
        }
        document.getElementById('incomeLabel').textContent  = label + ' — মোট আয়';
        document.getElementById('expenseLabel').textContent = label + ' — মোট খরচ';
        document.getElementById('revenueLabel').textContent = label + ' — নিট লাভ';
    }

    /* ════════════════════════════════════════════
       LOAD ALL DATA
    ════════════════════════════════════════════ */
    async function loadAll() {
        const month = getSelectedMonth();
        updateStatLabels(month);
        await Promise.all([loadStats(month), loadTrips(month)]);
    }

    async function loadStats(month) {
        const url = month
            ? `api/journey_api.php?action=get_finance_summary&month=${month}`
            : `api/journey_api.php?action=get_finance_summary`;
        try {
            const res = await fetch(url);
            const data = await res.json();
            if (data.success) {
                document.getElementById('todayProfit').textContent  = '৳ ' + fmt(data.today_profit);
                document.getElementById('totalIncome').textContent  = '৳ ' + fmt(data.total_income);
                document.getElementById('totalExpense').textContent = '৳ ' + fmt(data.total_expense);
                const rev = data.total_revenue ?? data.month_profit ?? 0;
                const revEl = document.getElementById('totalRevenue');
                revEl.textContent = '৳ ' + fmt(rev);
                revEl.className = 'finance-value' + (rev < 0 ? ' neg' : '');
            }
        } catch(e) { console.error('Stats load error', e); }
    }

    async function loadTrips(month) {
        const url = month
            ? `api/journey_api.php?action=get_all_trips&month=${month}`
            : `api/journey_api.php?action=get_all_trips`;
        try {
            const res = await fetch(url);
            const data = await res.json();
            if (data.success) {
                renderTrips(data.data);
                document.getElementById('tripCountText').textContent = `মোট ${data.data.length} টি ট্রিপ পাওয়া গেছে`;
            }
        } catch(e) { console.error('Trips load error', e); }
    }

    /* ════════════════════════════════════════════
       RENDER TRIP TABLE
    ════════════════════════════════════════════ */
    function renderTrips(trips) {
        const body = document.getElementById('tripTableBody');
        if (!trips.length) {
            body.innerHTML = `<tr><td colspan="10"><div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <p>এই সময়কালে কোনো ট্রিপ পাওয়া যায়নি</p>
            </div></td></tr>`;
            return;
        }
        body.innerHTML = trips.map(trip => {
            const income  = parseFloat(trip.trip_income ?? trip.rent_amount ?? 0);
            const fuel    = parseFloat(trip.fuel_cost    ?? 0);
            const driver  = parseFloat(trip.driver_bill  ?? 0);
            const helper  = parseFloat(trip.helper_bill  ?? 0);
            const toll    = parseFloat(trip.toll_fee     ?? 0);
            const expense = parseFloat(trip.total_expense ?? (fuel + driver + helper + toll));
            const rev     = parseFloat(trip.revenue ?? trip.net_revenue ?? 0);
            const dateStr = new Date(trip.start_time).toLocaleDateString('bn-BD', { year:'numeric', month:'short', day:'numeric' });
            const revClass = rev > 0 ? 'rev-plus' : (rev < 0 ? 'rev-neg' : 'rev-zero');
            const truckLabel = trip.truck_name || 'অজানা';
            const plateLabel = trip.plate_number || '';

            return `
            <tr>
                <td>
                    <div style="font-weight:700;color:var(--text-main);">${truckLabel}</div>
                    <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;">${dateStr}${plateLabel ? ' · '+plateLabel : ''}</div>
                </td>
                <td>
                    <div style="font-size:13px;font-weight:600;">${trip.start_location || '—'}</div>
                    <div style="font-size:11px;color:#94A3B8;">↓</div>
                    <div style="font-size:13px;font-weight:600;">${trip.end_location || 'চলমান'}</div>
                </td>
                <td><span class="amount-cell" style="color:#059669;">৳ ${fmt(income)}</span></td>
                <td><span class="amount-cell" style="color:#D97706;">৳ ${fmt(fuel)}</span></td>
                <td><span class="amount-cell">৳ ${fmt(driver)}</span></td>
                <td><span class="amount-cell">৳ ${fmt(helper)}</span></td>
                <td><span class="amount-cell">৳ ${fmt(toll)}</span></td>
                <td><span class="amount-cell" style="color:#64748B;">৳ ${fmt(expense)}</span></td>
                <td><span class="rev-badge ${revClass}">৳ ${fmt(rev)}</span></td>
                <td style="text-align:right;white-space:nowrap;">
                    <button onclick='openFinanceModal(${JSON.stringify(trip).replace(/'/g,"\\'")})'
                            style="background:#F8FAFC;color:var(--text-main);border:1.5px solid #E2E8F0;border-radius:8px;padding:6px 12px;cursor:pointer;font-size:12px;font-weight:600;margin-right:6px;font-family:inherit;">
                        <i class="fas fa-edit"></i> হিসাব
                    </button>
                    <button onclick="deleteTrip(${trip.id})"
                            style="background:#FFF1F2;color:#E11D48;border:1.5px solid #FECACA;border-radius:8px;padding:6px 10px;cursor:pointer;font-size:12px;font-family:inherit;">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            </tr>`;
        }).join('');
    }

    /* ════════════════════════════════════════════
       CREATE TRIP MODAL
    ════════════════════════════════════════════ */
    async function loadTrucks() {
        if (truckList.length) return; // cached
        try {
            const res  = await fetch('api/truck_api.php');
            const data = await res.json();
            if (data.success) {
                truckList = data.data;
                const sel = document.getElementById('c_truck');
                truckList.forEach(t => {
                    const opt = document.createElement('option');
                    opt.value = t.id;
                    opt.textContent = `${t.truck_name || t.name} (${t.plate_number})`;
                    sel.appendChild(opt);
                });
            }
        } catch(e) { console.error('Truck load error', e); }
    }

    function openCreateModal() {
        // Set today's date
        const today = new Date();
        const yyyy  = today.getFullYear();
        const mm    = String(today.getMonth()+1).padStart(2,'0');
        const dd    = String(today.getDate()).padStart(2,'0');
        document.getElementById('c_date').value = `${yyyy}-${mm}-${dd}`;

        // Reset form
        document.getElementById('createTripForm').reset();
        document.getElementById('c_date').value = `${yyyy}-${mm}-${dd}`;
        updatePreview();

        loadTrucks();
        document.getElementById('createModal').classList.add('open');
    }
    function closeCreateModal() {
        document.getElementById('createModal').classList.remove('open');
    }

    function updatePreview() {
        const income  = parseFloat(document.getElementById('c_rent').value) || 0;
        const fuel    = parseFloat(document.getElementById('c_fuel').value) || 0;
        const driver  = parseFloat(document.getElementById('c_driver').value) || 0;
        const helper  = parseFloat(document.getElementById('c_helper').value) || 0;
        const toll    = parseFloat(document.getElementById('c_toll').value) || 0;
        const expense = fuel + driver + helper + toll;
        const net     = income - expense;

        document.getElementById('prev_income').textContent  = '৳ ' + fmt(income);
        document.getElementById('prev_expense').textContent = '৳ ' + fmt(expense);
        document.getElementById('prev_net').textContent     = '৳ ' + fmt(net);

        const netEl  = document.getElementById('prev_net');
        const preEl  = document.getElementById('revenuePreview');
        const wrap   = document.getElementById('prev_net_wrapper');
        netEl.style.color = net < 0 ? '#E11D48' : '#059669';
        preEl.classList.toggle('loss', net < 0);
    }

    async function handleCreateSubmit(e) {
        e.preventDefault();
        const btn = document.getElementById('createSubmitBtn');
        btn.disabled = true;
        btn.innerHTML = '<span class="loading-spinner"></span> সংরক্ষণ হচ্ছে...';

        const payload = {
            action:         'create_standalone_trip',
            truck_id:       parseInt(document.getElementById('c_truck').value),
            trip_date:      document.getElementById('c_date').value,
            start_location: document.getElementById('c_from').value.trim(),
            end_location:   document.getElementById('c_to').value.trim(),
            trip_income:    parseFloat(document.getElementById('c_rent').value)   || 0,
            fuel_cost:      parseFloat(document.getElementById('c_fuel').value)   || 0,
            driver_bill:    parseFloat(document.getElementById('c_driver').value) || 0,
            helper_bill:    parseFloat(document.getElementById('c_helper').value) || 0,
            toll_fee:       parseFloat(document.getElementById('c_toll').value)   || 0,
        };

        try {
            const res    = await fetch('api/journey_api.php', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify(payload)
            });
            const result = await res.json();
            if (result.success) {
                showToast('ট্রিপ সফলভাবে যোগ হয়েছে! নিট লাভ: ৳ ' + fmt(result.revenue), 'success');
                closeCreateModal();
                loadAll();
            } else {
                showToast(result.message || 'একটি সমস্যা হয়েছে', 'error');
            }
        } catch(err) {
            showToast('সংযোগ সমস্যা', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-save"></i> ট্রিপ সংরক্ষণ করুন';
        }
    }

    /* ════════════════════════════════════════════
       EDIT FINANCE MODAL
    ════════════════════════════════════════════ */
    function openFinanceModal(trip) {
        document.getElementById('modalJourneyId').value = trip.id;
        document.getElementById('f_rent').value   = parseFloat(trip.trip_income ?? trip.rent_amount ?? 0);
        document.getElementById('f_fuel').value   = parseFloat(trip.fuel_cost   ?? 0);
        document.getElementById('f_driver').value = parseFloat(trip.driver_bill ?? 0);
        document.getElementById('f_helper').value = parseFloat(trip.helper_bill ?? 0);
        document.getElementById('f_toll').value   = parseFloat(trip.toll_fee    ?? 0);
        updateFinancePreview();
        document.getElementById('financeModal').classList.add('open');
    }
    function closeFinanceModal() {
        document.getElementById('financeModal').classList.remove('open');
    }

    function updateFinancePreview() {
        const income  = parseFloat(document.getElementById('f_rent').value)   || 0;
        const fuel    = parseFloat(document.getElementById('f_fuel').value)   || 0;
        const driver  = parseFloat(document.getElementById('f_driver').value) || 0;
        const helper  = parseFloat(document.getElementById('f_helper').value) || 0;
        const toll    = parseFloat(document.getElementById('f_toll').value)   || 0;
        const expense = fuel + driver + helper + toll;
        const net     = income - expense;

        document.getElementById('fp_income').textContent  = '৳ ' + fmt(income);
        document.getElementById('fp_expense').textContent = '৳ ' + fmt(expense);
        document.getElementById('fp_net').textContent     = '৳ ' + fmt(net);
        document.getElementById('fp_net').style.color     = net < 0 ? '#E11D48' : '#059669';
        document.getElementById('financePreview').classList.toggle('loss', net < 0);
    }

    async function handleFinanceSubmit(e) {
        e.preventDefault();
        const data = {
            action:      'update_finance',
            journey_id:  document.getElementById('modalJourneyId').value,
            trip_income: parseFloat(document.getElementById('f_rent').value)   || 0,
            fuel_cost:   parseFloat(document.getElementById('f_fuel').value)   || 0,
            driver_bill: parseFloat(document.getElementById('f_driver').value) || 0,
            helper_bill: parseFloat(document.getElementById('f_helper').value) || 0,
            toll_fee:    parseFloat(document.getElementById('f_toll').value)   || 0,
        };
        try {
            const res    = await fetch('api/journey_api.php', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify(data)
            });
            const result = await res.json();
            if (result.success) {
                showToast('হিসাব সফলভাবে আপডেট হয়েছে', 'success');
                closeFinanceModal();
                loadAll();
            } else {
                showToast(result.message, 'error');
            }
        } catch(err) {
            showToast('সংযোগ সমস্যা', 'error');
        }
    }

    /* ════════════════════════════════════════════
       DELETE
    ════════════════════════════════════════════ */
    async function deleteTrip(id) {
        if (!confirm('আপনি কি নিশ্চিত যে এই ট্রিপটি মুছে ফেলতে চান?')) return;
        try {
            const res    = await fetch('api/journey_api.php', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify({ action: 'delete_trip', journey_id: id })
            });
            const result = await res.json();
            if (result.success) {
                showToast('ট্রিপটি মুছে ফেলা হয়েছে', 'success');
                loadAll();
            } else {
                showToast(result.message, 'error');
            }
        } catch(err) {
            showToast('সংযোগ সমস্যা', 'error');
        }
    }

    /* ════════════════════════════════════════════
       HELPERS
    ════════════════════════════════════════════ */
    function fmt(n) {
        const num = parseFloat(n) || 0;
        return num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    }

    function showToast(msg, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast     = document.createElement('div');
        toast.className = `toast ${type}`;
        const iconMap   = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
        toast.innerHTML = `<i class="fas ${iconMap[type] || 'fa-info-circle'}"></i><span>${msg}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    /* ════════════════════════════════════════════
       INIT
    ════════════════════════════════════════════ */
    buildMonthOptions();
    loadAll();
    </script>
</body>
</html>
