'use client';

import { useState, useEffect } from 'react';
import { DEFAULT_CONFIG, DEFAULT_ALBUM_PHOTOS, THEMES_CATALOG } from '@/lib/defaultData';
import { toneOf } from '@/lib/templates/ids';
import { WeddingConfig, RsvpEntry, LookbookPhoto } from '@/lib/types';
import { saveClientConfig } from '@/lib/config';
import { saveClientRsvpList } from '@/lib/rsvpStorage';
import { generateWeddingSlug } from '@/lib/guestMapping';
import { guestCode, guestUrl, guestsOf } from '@/lib/guestLinks';
import { uploadMediaToCloudinary } from '@/lib/cloudinaryService';
import {
  getAllWeddings,
  createNewWedding,
  updateWedding,
  deleteWedding,
  getWeddingConfig,
  saveWeddingConfig,
  subscribeToWishes,
  WeddingSummary,
  DEFAULT_WEDDING_ID,
} from '@/lib/firebaseService';
import Link from 'next/link';
import './admin.css';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

// Modular Admin Components
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AdminWeddingBar } from '@/components/admin/AdminWeddingBar';
import { CreateWeddingModal } from '@/components/admin/modals/CreateWeddingModal';
import { EditWeddingModal } from '@/components/admin/modals/EditWeddingModal';
import { DeleteConfirmModal } from '@/components/admin/modals/DeleteConfirmModal';
import { SlugChangeModal } from '@/components/admin/modals/SlugChangeModal';
import { FeedbackModal } from '@/components/admin/modals/FeedbackModal';

import { WeddingsTab } from '@/components/admin/tabs/WeddingsTab';
import { BatchGeneratorTab } from '@/components/admin/tabs/BatchGeneratorTab';
import { ThemesTab } from '@/components/admin/tabs/ThemesTab';
import { ImagesTab } from '@/components/admin/tabs/ImagesTab';
import { RsvpTab } from '@/components/admin/tabs/RsvpTab';
import { CeremonyTab } from '@/components/admin/tabs/CeremonyTab';
import { AccountsTab } from '@/components/admin/tabs/AccountsTab';
import { RequestsTab } from '@/components/admin/tabs/RequestsTab';
import { getErrorMessage } from '@/lib/errors';

export default function AdminPage() {
  const { user, isAuthenticated, isLoading: isAuthLoading, openAuthModal, openProfileModal, openSocialPicker, logout } = useAuth();
  const isAuthorizedAdmin = Boolean(isAuthenticated && user?.isAdmin);
  const [activeTab, setActiveTab] = useState<'weddings' | 'requests' | 'batch' | 'theme' | 'images' | 'rsvp' | 'config' | 'accounts'>('weddings');
  const [newRequests, setNewRequests] = useState(0);
  const [config, setConfig] = useState<WeddingConfig>(DEFAULT_CONFIG);
  const [rsvpList, setRsvpList] = useState<RsvpEntry[]>([]);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  // Multi-wedding management state
  const [weddingList, setWeddingList] = useState<WeddingSummary[]>([]);
  const [activeWeddingSlug, setActiveWeddingSlug] = useState<string>(DEFAULT_WEDDING_ID);
  const [isLoadingWeddingData, setIsLoadingWeddingData] = useState<boolean>(false);
  const [weddingSearchTerm, setWeddingSearchTerm] = useState('');

  // Modal: Tạo Thiệp Cưới Mới
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createGroomName, setCreateGroomName] = useState('Quang Huy');
  const [createGroomFullName, setCreateGroomFullName] = useState('Nguyễn Quang Huy');
  const [createBrideName, setCreateBrideName] = useState('Thùy Tiên');
  const [createBrideFullName, setCreateBrideFullName] = useState('Trần Thùy Tiên');
  const [createWeddingDate, setCreateWeddingDate] = useState('2026-12-28T11:00');
  const [createTheme, setCreateTheme] = useState('song-hy-v2-do');
  const [createSlug, setCreateSlug] = useState('quanghuy-thuytien-2026');
  const [isManualSlug, setIsManualSlug] = useState(false);
  const [isCreatingWedding, setIsCreatingWedding] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Modal: Chỉnh Sửa Thông Tin Thiệp Cưới
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editOriginalSlug, setEditOriginalSlug] = useState('');
  const [editGroomName, setEditGroomName] = useState('');
  const [editGroomFullName, setEditGroomFullName] = useState('');
  const [editBrideName, setEditBrideName] = useState('');
  const [editBrideFullName, setEditBrideFullName] = useState('');
  const [editWeddingDate, setEditWeddingDate] = useState('');
  const [editTheme, setEditTheme] = useState('song-hy-v2-do');
  const [editSlug, setEditSlug] = useState('');
  const [isUpdatingWedding, setIsUpdatingWedding] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Modal: Xác Nhận Xóa Thiệp Cưới
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ slug: string; coupleName?: string } | null>(null);
  const [isDeletingWedding, setIsDeletingWedding] = useState(false);

  // Modal: Cảnh Báo Thay Đổi Đường Dẫn (Slug) khi Sửa
  const [isSlugChangeConfirmOpen, setIsSlugChangeConfirmOpen] = useState(false);

  // Modal: Thông Báo Kết Quả (Success / Feedback Dialog Modal)
  const [feedbackModal, setFeedbackModal] = useState<{
    isOpen: boolean;
    type: 'success_edit' | 'success_delete' | 'success_create' | 'error';
    title: string;
    message: string;
    slug?: string;
    coupleName?: string;
  }>({
    isOpen: false,
    type: 'success_edit',
    title: '',
    message: '',
  });

  // Tab 2 state: batch generator
  const [batchInput, setBatchInput] = useState('');
  const [urlFormat, setUrlFormat] = useState<'slug' | 'dash' | 'encoded'>('slug');
  const [domainPrefix, setDomainPrefix] = useState('');
  const [generatedLinks, setGeneratedLinks] = useState<
    { originalName: string; slug: string; fullUrl: string }[]
  >([]);

  /** Nạp danh sách khách đã lưu của một thiệp vào ô tên và bảng link (mỗi tên lấy mã link tạo gần nhất). */
  const showGuests = (cfg: WeddingConfig, slug: string) => {
    const list = guestsOf(cfg.guestMap);
    const base = domainPrefix.replace(/\/+$/, '') || window.location.origin;
    setBatchInput(list.map((g) => g.name).join('\n'));
    setGeneratedLinks(list.map((g) => ({ originalName: g.name, slug: g.code, fullUrl: guestUrl(base, slug, g.code) })));
  };

  // Tab 5 state: RSVP filter
  const [rsvpFilter, setRsvpFilter] = useState<'all' | 'trai' | 'gai' | 'yes' | 'no'>('all');

  // Link trong email báo yêu cầu mới: /admin?request=<id> mở tab Yêu cầu (?yeu-cau= là tên cũ)
  useEffect(() => {
    if (isAuthorizedAdmin && (() => { const q = new URLSearchParams(window.location.search); return q.get('request') ?? q.get('yeu-cau'); })()) setActiveTab('requests');
  }, [isAuthorizedAdmin]);

  // Từ nút "Tạo thiệp này" ở trang chủ: mở sẵn hộp tạo thiệp với mẫu, tên và ngày khách vừa xem thử
  // Chờ đăng nhập admin xong mới đọc, để tham số không mất khi phải đăng nhập trước
  useEffect(() => {
    if (!isAuthorizedAdmin) return;
    const q = new URLSearchParams(window.location.search);
    if ((q.get('create') ?? q.get('tao')) !== '1') return; // 'tao' là tên cũ, giữ cho link đã gửi
    const theme = q.get('theme');
    const groom = q.get('groom')?.trim().slice(0, 40);
    const bride = q.get('bride')?.trim().slice(0, 40);
    const date = q.get('date');
    if (theme && THEMES_CATALOG.some((t) => t.id === theme)) setCreateTheme(theme);
    if (groom) { setCreateGroomName(groom); setCreateGroomFullName(groom); }
    if (bride) { setCreateBrideName(bride); setCreateBrideFullName(bride); }
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) setCreateWeddingDate(`${date}T11:00`);
    setIsManualSlug(false);
    setActiveTab('weddings');
    setIsCreateModalOpen(true);
    window.history.replaceState(null, '', window.location.pathname);
  }, [isAuthorizedAdmin]);

  // Tự động sinh slug khi thay đổi tên chú rể, tên cô dâu, ngày cưới
  useEffect(() => {
    if (!isManualSlug) {
      const autoSlug = generateWeddingSlug(createGroomName, createBrideName, createWeddingDate);
      setCreateSlug(autoSlug);
    }
  }, [createGroomName, createBrideName, createWeddingDate, isManualSlug]);

  // Cố định background màu hồng hiện tại cho phần quản trị (không bị đổi khi thay đổi theme)
  useEffect(() => {
    document.body.classList.add('admin-mode');
    return () => {
      document.body.classList.remove('admin-mode');
    };
  }, []);

  // Nạp danh sách đám cưới từ Firestore khi khởi động
  useEffect(() => {
    let isMounted = true;
    setDomainPrefix(window.location.origin);

    async function loadWeddings() {
      try {
        const list = await getAllWeddings();
        if (!isMounted) return;
        setWeddingList(list);

        const urlParams = new URLSearchParams(window.location.search);
        const paramSlug = urlParams.get('wedding');
        const targetSlug =
          paramSlug && list.some((w: WeddingSummary) => w.id === paramSlug)
            ? paramSlug
            : list[0]?.id || DEFAULT_WEDDING_ID;

        setActiveWeddingSlug(targetSlug);
        const weddingCfg = await getWeddingConfig(targetSlug);
        if (!isMounted) return;
        if (weddingCfg) {
          setConfig(weddingCfg);
          showGuests(weddingCfg, targetSlug);
          if (weddingCfg.theme) {
            document.body.setAttribute('data-theme', weddingCfg.theme);
          }
        }
      } catch (err) {
        console.warn('Lỗi tải dữ liệu đám cưới:', err);
      }
    }

    loadWeddings();
    return () => {
      isMounted = false;
    };
  }, []);

  // Lắng nghe RSVP realtime cho đúng đám cưới đang chọn
  useEffect(() => {
    if (!activeWeddingSlug) return;
    const unsub = subscribeToWishes(activeWeddingSlug, (wishes) => {
      setRsvpList(wishes);
    });
    return () => unsub();
  }, [activeWeddingSlug]);

  // Chuyển đổi đám cưới đang quản trị
  const handleSwitchWedding = async (newSlug: string) => {
    if (newSlug === activeWeddingSlug) return;
    try {
      setIsLoadingWeddingData(true);
      setActiveWeddingSlug(newSlug);
      const targetConfig = await getWeddingConfig(newSlug);
      if (targetConfig) {
        setConfig(targetConfig);
        showGuests(targetConfig, newSlug);
        if (targetConfig.theme) {
          document.body.setAttribute('data-theme', targetConfig.theme);
        }
        showToast(`Đã chuyển sang quản trị thiệp: /${newSlug}`);
      }
    } catch {
      showToast(`Không thể tải thiệp cưới /${newSlug}`, 'error');
    } finally {
      setIsLoadingWeddingData(false);
    }
  };

  // Khởi tạo đám cưới mới
  const handleCreateWeddingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    const cleanSlug = createSlug.trim().toLowerCase();
    if (!cleanSlug) {
      setCreateError('Vui lòng nhập đường dẫn slug cho thiệp cưới.');
      return;
    }
    if (!createGroomName.trim() || !createBrideName.trim()) {
      setCreateError('Vui lòng nhập đầy đủ tên Chú Rể và Cô Dâu.');
      return;
    }

    try {
      setIsCreatingWedding(true);
      const newWeddingData: Partial<WeddingConfig> = {
        weddingDate: createWeddingDate,
        theme: createTheme,
        groom: {
          ...DEFAULT_CONFIG.groom,
          name: createGroomName.trim(),
          fullName: createGroomFullName.trim() || createGroomName.trim(),
        },
        bride: {
          ...DEFAULT_CONFIG.bride,
          name: createBrideName.trim(),
          fullName: createBrideFullName.trim() || createBrideName.trim(),
        },
        ceremonyGroom: {
          ...DEFAULT_CONFIG.ceremonyGroom,
          time: createWeddingDate,
        },
        ceremonyBride: {
          ...DEFAULT_CONFIG.ceremonyBride,
          time: createWeddingDate,
        },
      };

      const created = await createNewWedding(cleanSlug, newWeddingData);
      const list = await getAllWeddings();
      setWeddingList(list);
      setActiveWeddingSlug(cleanSlug);
      setConfig(created);
      showGuests(created, cleanSlug);
      if (created.theme) {
        document.body.setAttribute('data-theme', created.theme);
      }
      setIsCreateModalOpen(false);
      showToast(`Khởi tạo thiệp cưới /${cleanSlug} thành công! Đang mở màn sửa thiệp…`);
      window.location.assign(`/admin/edit/${cleanSlug}`);
    } catch (err) {
      setCreateError(getErrorMessage(err, 'Có lỗi xảy ra khi tạo thiệp cưới.'));
    } finally {
      setIsCreatingWedding(false);
    }
  };

  // Mở modal chỉnh sửa thiệp cưới hiện tại
  const handleOpenEditModal = () => {
    setEditGroomName(config.groom.name || '');
    setEditGroomFullName(config.groom.fullName || '');
    setEditBrideName(config.bride.name || '');
    setEditBrideFullName(config.bride.fullName || '');
    setEditWeddingDate(config.weddingDate || '2026-11-20T11:00');
    setEditTheme(config.theme || 'song-hy-v2-do');
    setEditSlug(activeWeddingSlug);
    setEditOriginalSlug(activeWeddingSlug);
    setEditError(null);
    setIsEditModalOpen(true);
  };

  // Thực hiện lưu cấu hình thiệp cưới sau khi chỉnh sửa
  const executeUpdateWedding = async (cleanNewSlug: string, sourceSlug: string) => {
    try {
      setIsUpdatingWedding(true);
      const updateData: Partial<WeddingConfig> = {
        weddingDate: editWeddingDate,
        theme: editTheme,
        groom: {
          ...config.groom,
          name: editGroomName.trim(),
          fullName: editGroomFullName.trim() || editGroomName.trim(),
        },
        bride: {
          ...config.bride,
          name: editBrideName.trim(),
          fullName: editBrideFullName.trim() || editBrideName.trim(),
        },
        ceremonyGroom: {
          ...config.ceremonyGroom,
          time: editWeddingDate,
        },
        ceremonyBride: {
          ...config.ceremonyBride,
          time: editWeddingDate,
        },
      };

      const updated = await updateWedding(sourceSlug, cleanNewSlug, updateData);
      const list = await getAllWeddings();
      setWeddingList(list);
      setActiveWeddingSlug(cleanNewSlug);
      setConfig(updated);
      if (updated.theme) {
        document.body.setAttribute('data-theme', updated.theme);
      }
      setIsEditModalOpen(false);
      setIsSlugChangeConfirmOpen(false);

      // Hiển thị modal thông báo sửa thành công
      setFeedbackModal({
        isOpen: true,
        type: 'success_edit',
        title: 'Cập Nhật Thiệp Cưới Thành Công!',
        message: `Thông tin thiệp cưới của ${editGroomName} & ${editBrideName} đã được cập nhật thành công lên Firestore.`,
        slug: cleanNewSlug,
        coupleName: `${editGroomName} & ${editBrideName}`,
      });
    } catch (err) {
      setEditError(getErrorMessage(err, 'Có lỗi xảy ra khi cập nhật thiệp cưới.'));
      setIsSlugChangeConfirmOpen(false);
    } finally {
      setIsUpdatingWedding(false);
    }
  };

  // Cập nhật thông tin thiệp cưới sau khi chỉnh sửa
  const handleUpdateWeddingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError(null);

    const cleanNewSlug = editSlug.trim().toLowerCase();
    if (!cleanNewSlug) {
      setEditError('Vui lòng nhập đường dẫn slug cho thiệp cưới.');
      return;
    }
    if (!editGroomName.trim() || !editBrideName.trim()) {
      setEditError('Vui lòng nhập đầy đủ tên Chú Rể và Cô Dâu.');
      return;
    }

    const sourceSlug = editOriginalSlug || activeWeddingSlug;

    // Nếu người dùng thay đổi slug, hiển thị modal xác nhận đổi slug trước khi lưu
    if (cleanNewSlug !== sourceSlug) {
      setIsSlugChangeConfirmOpen(true);
      return;
    }

    await executeUpdateWedding(cleanNewSlug, sourceSlug);
  };

  // Mở modal sửa một thiệp cưới cụ thể từ danh sách
  const handleEditSpecificWedding = async (w: WeddingSummary) => {
    try {
      setIsLoadingWeddingData(true);
      setActiveWeddingSlug(w.id);
      const targetConfig = await getWeddingConfig(w.id);
      if (targetConfig) {
        setConfig(targetConfig);
        showGuests(targetConfig, w.id);
        setEditGroomName(targetConfig.groom?.name || w.groomName);
        setEditGroomFullName(targetConfig.groom?.fullName || '');
        setEditBrideName(targetConfig.bride?.name || w.brideName);
        setEditBrideFullName(targetConfig.bride?.fullName || '');
        setEditWeddingDate(targetConfig.weddingDate || w.weddingDate);
        setEditTheme(targetConfig.theme || w.theme);
        setEditSlug(w.id);
        setEditOriginalSlug(w.id);
        setEditError(null);
        setIsEditModalOpen(true);
      }
    } catch {
      showToast(`Không thể tải thông tin thiệp /${w.id}`, 'error');
    } finally {
      setIsLoadingWeddingData(false);
    }
  };

  // Mở modal xác nhận xóa thiệp cưới (thay thế window.confirm)
  const handleOpenDeleteModal = (slug: string, coupleName?: string) => {
    setDeleteTarget({ slug, coupleName });
    setIsDeleteModalOpen(true);
  };

  // Xác nhận xóa thiệp cưới khỏi hệ thống Firestore
  const handleConfirmDeleteWedding = async () => {
    if (!deleteTarget) return;
    const { slug, coupleName } = deleteTarget;
    try {
      setIsDeletingWedding(true);
      await deleteWedding(slug);
      const list = await getAllWeddings();
      setWeddingList(list);

      // Nếu thiệp vừa bị xóa là thiệp đang chọn, chuyển sang thiệp khác
      if (slug === activeWeddingSlug) {
        const nextSlug = list[0]?.id || 'manhdung-maichi-2026';
        setActiveWeddingSlug(nextSlug);
        const nextCfg = await getWeddingConfig(nextSlug);
        if (nextCfg) setConfig(nextCfg);
      }

      setIsDeleteModalOpen(false);
      setDeleteTarget(null);

      // Hiển thị modal thông báo xóa thành công
      setFeedbackModal({
        isOpen: true,
        type: 'success_delete',
        title: 'Đã Xóa Thiệp Cưới Thành Công',
        message: `Thiệp cưới của ${coupleName || slug} (/${slug}) đã được xóa vĩnh viễn khỏi cơ sở dữ liệu Firestore.`,
        slug,
        coupleName,
      });
    } catch (err) {
      showToast(`Lỗi khi xóa: ${getErrorMessage(err, 'Thất bại')}`, 'error');
    } finally {
      setIsDeletingWedding(false);
    }
  };

  /** Thông báo sau thao tác: mặc định là thành công, lỗi thì truyền 'error'. */
  const showToast = (msg: string, kind: 'success' | 'error' | 'info' = 'success') => {
    toast[kind](msg);
  };

  const copyToClipboard = (text: string, msg = 'Đã sao chép vào bộ nhớ tạm!') => {
    navigator.clipboard.writeText(text).then(() => showToast(msg), () => showToast('Không sao chép được, bạn chọn và sao chép thủ công nhé.', 'error'));
  };

  // 1. Batch Link Generator
  const handleGenerateBatch = async () => {
    const lines = batchInput
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const base = domainPrefix.replace(/\/+$/, '') || window.location.origin;
    const newGuestMap: Record<string, string> = { ...config.guestMap };

    const results = lines.map((name) => {
      // Cùng cách tạo mã với mục Link mời từng khách ở trang sửa thiệp
      const slug = guestCode(name, urlFormat);

      newGuestMap[slug.toLowerCase()] = name;

      const fullUrl = guestUrl(base, activeWeddingSlug, slug);
      return {
        originalName: name,
        slug,
        fullUrl,
      };
    });

    setGeneratedLinks(results);

    const updated = { ...config, guestMap: newGuestMap };
    setConfig(updated);
    saveClientConfig(updated);
    try {
      await saveWeddingConfig(activeWeddingSlug, updated);
    } catch (err) {
      // Không lưu được danh sách khách: link vẫn mở được nhưng tên có thể hiện sai dấu
      console.error('Lưu danh sách khách thất bại:', err);
      showToast(`Đã tạo ${results.length} link nhưng CHƯA lưu được tên khách lên máy chủ. Kiểm tra kết nối Firebase rồi bấm tạo lại.`, 'error');
      return;
    }
    showToast(`Đã tạo ${results.length} link mời cho thiệp /${activeWeddingSlug}!`);
  };

  const handleCopyAllLinks = () => {
    if (generatedLinks.length === 0) return;
    const text = generatedLinks.map((item) => `${item.originalName}: ${item.fullUrl}`).join('\n');
    copyToClipboard(text, `Đã sao chép ${generatedLinks.length} đường link mời!`);
  };

  const handleExportBatchCsv = () => {
    if (generatedLinks.length === 0) return;
    const header = 'Họ và Tên,Mã Slug,Đường Link Mời Thiệp\n';
    const rows = generatedLinks
      .map((item) => `"${item.originalName}","${item.slug}","${item.fullUrl}"`)
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Danh_Sach_Link_${activeWeddingSlug}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất file CSV thành công!');
  };

  // 2. Theme Selection
  const handleSelectTheme = async (themeId: string, customHtml?: string, tone?: string) => {
    const updated = { ...config, theme: themeId, customAiHtml: customHtml || undefined, tone: toneOf(themeId, tone ?? config.tone) };
    setConfig(updated);
    saveClientConfig(updated);
    document.body.setAttribute('data-theme', themeId);
    try {
      await saveWeddingConfig(activeWeddingSlug, updated);
      showToast(`Đã áp dụng mẫu giao diện: ${themeId}`);
    } catch (err) {
      showToast(`Chưa lưu được mẫu giao diện: ${getErrorMessage(err, 'Thất bại')}`, 'error');
    }
  };

  const handleApplyCustomAiHtml = async (html: string, prompt: string) => {
    const updated = {
      ...config,
      customAiHtml: html,
      customAiPrompt: prompt,
    };
    setConfig(updated);
    saveClientConfig(updated);
    try {
      await saveWeddingConfig(activeWeddingSlug, updated);
      showToast('Đã áp dụng giao diện AI vào thiệp cưới.');
    } catch (err) {
      showToast(`Chưa lưu được giao diện AI: ${getErrorMessage(err, 'Thất bại')}`, 'error');
    }
  };

  // Bật/tắt live lời chúc trên trang thiệp đang chọn (lưu null để xoá trường khi bật lại)
  const handleToggleWishChat = async (hide: boolean) => {
    const updated = { ...config, hideWishChat: hide || undefined };
    try {
      await saveWeddingConfig(activeWeddingSlug, updated);
      setConfig(updated);
      showToast(hide ? 'Đã ẩn live lời chúc trên thiệp này.' : 'Đã hiện lại live lời chúc trên thiệp này.');
    } catch (err) {
      showToast(`Chưa lưu được: ${getErrorMessage(err, 'Thất bại')}`, 'error');
      throw err;
    }
  };

  // CSS riêng của thiệp đang chọn: '' = xoá (lưu null để xoá trường trên Firestore)
  const handleSaveCustomCss = async (css: string) => {
    const updated = { ...config, customCss: css || undefined };
    try {
      await saveWeddingConfig(activeWeddingSlug, updated);
      setConfig(updated);
      showToast(css ? 'Đã lưu CSS riêng cho thiệp này.' : 'Đã xoá CSS riêng, thiệp về giao diện gốc của mẫu.');
    } catch (err) {
      showToast(`Chưa lưu được CSS riêng: ${getErrorMessage(err, 'Thất bại')}`, 'error');
      throw err;
    }
  };

  // 3. Image & Lookbook Manager
  const handleUpdateHeroImage = async (key: keyof WeddingConfig['images'], val: string) => {
    const updated = {
      ...config,
      images: { ...config.images, [key]: val },
    };
    setConfig(updated);
    saveClientConfig(updated);
    try {
      await saveWeddingConfig(activeWeddingSlug, updated);
      showToast('Đã cập nhật ảnh cưới.');
    } catch (err) {
      showToast(`Chưa lưu được ảnh cưới: ${getErrorMessage(err, 'Thất bại')}`, 'error');
    }
  };

  const handleUploadHeroImage = async (key: keyof WeddingConfig['images'], file: File) => {
    try {
      setUploadingSlot(`hero-${key}`);
      toast.loading('Đang tải ảnh lên…', { id: `upload-hero-${key}` });
      const res = await uploadMediaToCloudinary(file, { folder: 'hero', weddingId: activeWeddingSlug });
      toast.dismiss(`upload-hero-${key}`);
      await handleUpdateHeroImage(key, res.url);
    } catch (err) {
      toast.error(`Lỗi tải ảnh: ${getErrorMessage(err, 'Thất bại')}`, { id: `upload-hero-${key}` });
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleUpdateLookbookSlot = async (index: number, field: keyof LookbookPhoto, val: string) => {
    const updatedPhotos = [...config.albumPhotos];
    if (updatedPhotos[index]) {
      updatedPhotos[index] = { ...updatedPhotos[index], [field]: val };
      const updated = { ...config, albumPhotos: updatedPhotos };
      setConfig(updated);
      saveClientConfig(updated);
      try {
        await saveWeddingConfig(activeWeddingSlug, updated);
      } catch {}
    }
  };

  const handleUploadLookbookPhoto = async (index: number, file: File) => {
    try {
      setUploadingSlot(`lookbook-${index}`);
      toast.loading('Đang tải ảnh lên…', { id: `upload-album-${index}` });
      const res = await uploadMediaToCloudinary(file, { folder: 'album', weddingId: activeWeddingSlug });
      await handleUpdateLookbookSlot(index, 'src', res.url);
      toast.success(`Đã cập nhật ảnh trang ${index + 1}.`, { id: `upload-album-${index}` });
    } catch (err) {
      toast.error(`Lỗi tải ảnh: ${getErrorMessage(err, 'Thất bại')}`, { id: `upload-album-${index}` });
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleRestoreDefaultPhotos = async () => {
    const updated = { ...config, albumPhotos: DEFAULT_ALBUM_PHOTOS.slice() };
    setConfig(updated);
    saveClientConfig(updated);
    try {
      await saveWeddingConfig(activeWeddingSlug, updated);
      showToast('Đã khôi phục bộ 20 ảnh mẫu mặc định.');
    } catch (err) {
      showToast(`Chưa lưu được bộ ảnh mẫu: ${getErrorMessage(err, 'Thất bại')}`, 'error');
    }
  };

  // 4. RSVP Manager
  const handleDeleteRsvp = (id: string | number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa phản hồi này không?')) return;
    const updated = rsvpList.filter((item) => item.id !== id);
    setRsvpList(updated);
    saveClientRsvpList(updated);
    showToast('Đã xóa phản hồi!');
  };

  const handleExportRsvpCsv = () => {
    if (rsvpList.length === 0) return;
    const header = 'ID,Họ và Tên,Khách Phía,Trạng Thái,Số Người,Lời Chúc,Thời Gian\n';
    const rows = rsvpList
      .map(
        (item) =>
          `"${item.id}","${item.name}","${item.side}","${
            item.attending === 'yes' ? 'Tham dự' : 'Vắng mặt'
          }","${item.guestsCount}","${item.message.replace(/"/g, '""')}","${item.createdAt}"`
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Danh_Sach_RSVP_${activeWeddingSlug}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất sổ lưu bút CSV!');
  };

  // 5. Config Save
  const handleSaveGeneralConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    saveClientConfig(config);
    try {
      await saveWeddingConfig(activeWeddingSlug, config);
      showToast(`Đã lưu cấu hình thiệp /${activeWeddingSlug}.`);
    } catch (err) {
      showToast(`Chưa lưu được lên máy chủ, mới lưu trên máy này: ${getErrorMessage(err, 'Thất bại')}`, 'error');
    }
  };

  const totalAttendees = rsvpList
    .filter((r) => r.attending === 'yes')
    .reduce((acc, r) => acc + (r.guestsCount || 1), 0);

  // Tự động kích hoạt manage mode khi đã đăng nhập Admin
  useEffect(() => {
    if (isAuthorizedAdmin) {
      sessionStorage.setItem('wedding_manage_mode', 'true');
    }
  }, [isAuthorizedAdmin]);

  // 1. Màn hình đang kiểm tra phiên đăng nhập
  if (isAuthLoading) {
    return (
      <div className="admin-page-root" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--a-bg)' }}>
        <div style={{ textAlign: 'center', padding: '30px' }}>
          <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2.5rem', color: 'var(--ruby-primary)', marginBottom: '16px' }} />
          <p style={{ color: 'var(--text-main)', fontWeight: 600 }}>Đang kiểm tra quyền quản trị viên...</p>
        </div>
      </div>
    );
  }

  // 2. Màn hình yêu cầu đăng nhập nếu chưa đăng nhập
  if (!isAuthenticated || !user) {
    return (
      <div className="admin-page-root" style={{ minHeight: '100vh', background: 'var(--a-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', position: 'relative' }}>
        <div
          style={{
            maxWidth: '500px',
            width: '100%',
            background: 'var(--a-card)',
            borderRadius: 'var(--a-radius-lg)',
            border: '1.5px solid var(--border-gold, var(--a-line))',
            boxShadow: 'none',
            padding: '42px 34px',
            textAlign: 'center',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div
            style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              background: 'var(--a-danger-soft)',
              border: '2px solid var(--a-line)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.2rem',
              color: 'var(--ruby-primary)',
              marginBottom: '20px',
              boxShadow: 'none',
            }}
          >
            <i className="fa-solid fa-lock" />
          </div>

          <h2 style={{ fontFamily: 'var(--font-serif)', color: 'var(--ruby-primary)', fontSize: '1.7rem', margin: '0 0 10px' }}>
            Khu Vực Quản Trị Hệ Thống
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6, margin: '0 0 22px' }}>
            Trang này yêu cầu đăng nhập bằng tài khoản Quản trị viên được cấp quyền trong hệ thống.
          </p>


          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button
              type="button"
              className="btn-submit-rsvp"
              onClick={() => openAuthModal('login')}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: 'var(--a-radius-lg)',
                fontSize: '0.96rem',
                fontWeight: 600,
                boxShadow: 'none',
              }}
            >
              <i className="fa-solid fa-right-to-bracket" style={{ marginRight: '8px' }} />
              Đăng Nhập Quản Trị Viên
            </button>

            <Link
              href="/"
              style={{
                display: 'inline-block',
                padding: '12px',
                fontSize: '0.88rem',
                color: 'var(--text-muted)',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              <i className="fa-solid fa-arrow-left" style={{ marginRight: '6px' }} /> Quay Lại Trang Thiệp Cưới
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Màn hình từ chối quyền (403) nếu email không thuộc danh sách Admin
  if (!isAuthorizedAdmin) {
    return (
      <div className="admin-page-root" style={{ minHeight: '100vh', background: 'var(--a-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', position: 'relative' }}>
        <div
          style={{
            maxWidth: '520px',
            width: '100%',
            background: 'var(--a-card)',
            borderRadius: 'var(--a-radius-lg)',
            border: '1.5px solid var(--a-danger-line)',
            boxShadow: 'none',
            padding: '40px 32px',
            textAlign: 'center',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div
            style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              background: 'var(--a-soft)',
              border: '2px solid var(--a-line)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.2rem',
              color: 'var(--a-danger)',
              marginBottom: '20px',
            }}
          >
            <i className="fa-solid fa-user-xmark" />
          </div>

          <h2 style={{ fontFamily: 'var(--font-serif)', color: 'var(--a-danger)', fontSize: '1.65rem', margin: '0 0 10px' }}>
            Từ Chối Quyền Quản Trị
          </h2>
          <p style={{ color: 'var(--a-ink)', fontSize: '0.92rem', lineHeight: 1.6, margin: '0 0 20px' }}>
            Bạn đang đăng nhập bằng tài khoản: <br />
            <strong style={{ color: 'var(--a-ink)', fontSize: '1rem' }}>{user.email}</strong>
          </p>

          <div
            style={{
              background: 'var(--a-danger-soft)',
              border: '1px solid var(--a-line)',
              borderRadius: 'var(--a-radius-lg)',
              padding: '14px',
              fontSize: '0.86rem',
              color: 'var(--a-danger)',
              lineHeight: 1.5,
              marginBottom: '24px',
              textAlign: 'left',
            }}
          >
            <i className="fa-solid fa-triangle-exclamation" style={{ marginRight: '6px' }} />
            Email này không nằm trong danh sách Quản trị viên của hệ thống. Vui lòng đăng xuất rồi đăng nhập bằng tài khoản quản trị.
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button
              type="button"
              className="btn-submit-rsvp"
              onClick={() => openAuthModal('login')}
              style={{ width: '100%', padding: '13px', borderRadius: 'var(--a-radius-lg)', fontSize: '0.92rem', fontWeight: 600 }}
            >
              <i className="fa-solid fa-users" style={{ marginRight: '8px' }} />
              Đổi Sang Tài Khoản Admin
            </button>

            <button
              type="button"
              onClick={logout}
              style={{
                padding: '12px',
                borderRadius: 'var(--a-radius-lg)',
                border: '1px solid var(--a-line)',
                background: 'var(--a-card)',
                color: 'var(--a-muted)',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              <i className="fa-solid fa-arrow-right-from-bracket" style={{ marginRight: '6px' }} />
              Đăng Xuất
            </button>

            <Link
              href="/"
              style={{
                display: 'inline-block',
                padding: '8px',
                fontSize: '0.84rem',
                color: 'var(--text-muted)',
                textDecoration: 'none',
              }}
            >
              Về Trang Thiệp Cưới
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page-root" style={{ minHeight: '100vh', background: 'var(--a-bg)', position: 'relative' }}>

      <div className="admin-container" style={{ position: 'relative', zIndex: 2 }}>
        {/* Top Bar Navigation */}
        <AdminHeader
          activeWeddingSlug={activeWeddingSlug}
          user={user}
          isAuthenticated={isAuthenticated}
          openAuthModal={openAuthModal}
          openProfileModal={openProfileModal}
          logout={logout}
        />

        {/* Active Wedding Selector & Action Bar */}
        <AdminWeddingBar
          weddingList={weddingList}
          activeWeddingSlug={activeWeddingSlug}
          config={config}
          isLoadingWeddingData={isLoadingWeddingData}
          onSwitchWedding={handleSwitchWedding}
          onOpenCreateModal={() => setIsCreateModalOpen(true)}
          onOpenEditModal={handleOpenEditModal}
          onOpenDeleteModal={handleOpenDeleteModal}
        />

        {/* Modal: Khởi Tạo Thiệp Cưới Mới */}
        <CreateWeddingModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateWeddingSubmit}
          groomName={createGroomName}
          setGroomName={setCreateGroomName}
          groomFullName={createGroomFullName}
          setGroomFullName={setCreateGroomFullName}
          brideName={createBrideName}
          setBrideName={setCreateBrideName}
          brideFullName={createBrideFullName}
          setBrideFullName={setCreateBrideFullName}
          weddingDate={createWeddingDate}
          setWeddingDate={setCreateWeddingDate}
          theme={createTheme}
          setTheme={setCreateTheme}
          slug={createSlug}
          setSlug={setCreateSlug}
          isManualSlug={isManualSlug}
          setIsManualSlug={setIsManualSlug}
          isCreating={isCreatingWedding}
          error={createError}
        />

        {/* Modal: Chỉnh Sửa Thông Tin Thiệp Cưới */}
        <EditWeddingModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdateWeddingSubmit}
          originalSlug={editOriginalSlug}
          groomName={editGroomName}
          setGroomName={setEditGroomName}
          groomFullName={editGroomFullName}
          setGroomFullName={setEditGroomFullName}
          brideName={editBrideName}
          setBrideName={setEditBrideName}
          brideFullName={editBrideFullName}
          setBrideFullName={setEditBrideFullName}
          weddingDate={editWeddingDate}
          setWeddingDate={setEditWeddingDate}
          theme={editTheme}
          setTheme={setEditTheme}
          slug={editSlug}
          setSlug={setEditSlug}
          isUpdating={isUpdatingWedding}
          error={editError}
        />

        {/* Modal: Xác Nhận Xóa Thiệp Cưới */}
        <DeleteConfirmModal
          isOpen={isDeleteModalOpen}
          target={deleteTarget}
          isDeleting={isDeletingWedding}
          onClose={() => {
            if (!isDeletingWedding) {
              setIsDeleteModalOpen(false);
              setDeleteTarget(null);
            }
          }}
          onConfirm={handleConfirmDeleteWedding}
        />

        {/* Modal: Cảnh Báo Thay Đổi Đường Dẫn (Slug) khi Sửa */}
        <SlugChangeModal
          isOpen={isSlugChangeConfirmOpen}
          oldSlug={editOriginalSlug || activeWeddingSlug}
          newSlug={editSlug.trim().toLowerCase()}
          isUpdating={isUpdatingWedding}
          onClose={() => setIsSlugChangeConfirmOpen(false)}
          onConfirm={() => executeUpdateWedding(editSlug.trim().toLowerCase(), editOriginalSlug || activeWeddingSlug)}
        />

        {/* Modal: Thông Báo Kết Quả */}
        <FeedbackModal
          isOpen={feedbackModal.isOpen}
          type={feedbackModal.type}
          title={feedbackModal.title}
          message={feedbackModal.message}
          slug={feedbackModal.slug}
          coupleName={feedbackModal.coupleName}
          onClose={() => setFeedbackModal((prev) => ({ ...prev, isOpen: false }))}
          onCopyLink={(url) => copyToClipboard(url, 'Đã sao chép link!')}
        />

        {/* Tab Controls */}
        <nav className="admin-tabs" aria-label="Admin Tabs">
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'weddings' ? 'active' : ''}`}
            onClick={() => setActiveTab('weddings')}
          >
            <i className="fa-solid fa-list-check" />
            <span>Thiệp cưới ({weddingList.length})</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
          >
            <i className="fa-solid fa-inbox" />
            <span>Yêu cầu{newRequests > 0 ? ` (${newRequests})` : ''}</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'batch' ? 'active' : ''}`}
            onClick={() => setActiveTab('batch')}
          >
            <i className="fa-solid fa-wand-magic-sparkles" />
            <span>Link khách</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'theme' ? 'active' : ''}`}
            onClick={() => setActiveTab('theme')}
          >
            <i className="fa-solid fa-palette" />
            <span>Mẫu thiệp ({THEMES_CATALOG.length})</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'images' ? 'active' : ''}`}
            onClick={() => setActiveTab('images')}
          >
            <i className="fa-solid fa-images" />
            <span>Ảnh cưới</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'rsvp' ? 'active' : ''}`}
            onClick={() => setActiveTab('rsvp')}
          >
            <i className="fa-solid fa-users-viewfinder" />
            <span>Phản hồi</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'config' ? 'active' : ''}`}
            onClick={() => setActiveTab('config')}
          >
            <i className="fa-solid fa-sliders" />
            <span>Thông tin hôn lễ</span>
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'accounts' ? 'active' : ''}`}
            onClick={() => setActiveTab('accounts')}
          >
            <i className="fa-solid fa-users-gear" />
            <span>Tài khoản</span>
          </button>
        </nav>

        {/* TAB 1: Multi-Wedding Manager */}
        <div className={`admin-section ${activeTab === 'weddings' ? 'active' : ''}`}>
          <WeddingsTab
            weddingList={weddingList}
            activeWeddingSlug={activeWeddingSlug}
            searchTerm={weddingSearchTerm}
            onSearchChange={setWeddingSearchTerm}
            onSelectWedding={handleSwitchWedding}
            onEditWedding={handleEditSpecificWedding}
            onDeleteWedding={handleOpenDeleteModal}
            onCreateClick={() => setIsCreateModalOpen(true)}
            onCopyLink={(url) => copyToClipboard(url, 'Đã sao chép link!')}
          />
        </div>

        {/* TAB 2: Batch Link Generator */}
        <div className={`admin-section ${activeTab === 'batch' ? 'active' : ''}`}>
          <BatchGeneratorTab
            wedding={{ slug: activeWeddingSlug, title: [config.groom?.name, config.bride?.name].filter(Boolean).join(' & '), saved: Object.keys(config.guestMap || {}).length }}
            batchInput={batchInput}
            setBatchInput={setBatchInput}
            urlFormat={urlFormat}
            setUrlFormat={setUrlFormat}
            domainPrefix={domainPrefix}
            setDomainPrefix={setDomainPrefix}
            generatedLinks={generatedLinks}
            onGenerateBatch={handleGenerateBatch}
            onCopyLink={(t) => copyToClipboard(t, 'Đã sao chép link!')}
            onExportTxt={handleCopyAllLinks}
            onExportCsv={handleExportBatchCsv}
          />
        </div>

        {/* TAB 3: Theme Selection */}
        <div className={`admin-section ${activeTab === 'theme' ? 'active' : ''}`}>
          <ThemesTab
            config={config}
            onSelectTheme={handleSelectTheme}
            onApplyCustomAiHtml={handleApplyCustomAiHtml}
            onSaveCustomCss={handleSaveCustomCss}
            onToggleWishChat={handleToggleWishChat}
            activeWeddingSlug={activeWeddingSlug}
          />
        </div>

        {/* TAB 4: Image & Lookbook Manager */}
        <div className={`admin-section ${activeTab === 'images' ? 'active' : ''}`}>
          <ImagesTab
            config={config}
            activeWeddingSlug={activeWeddingSlug}
            uploadingSlot={uploadingSlot}
            onUpdateHeroImage={handleUpdateHeroImage}
            onUploadHeroImage={handleUploadHeroImage}
            onRestoreDefaultPhotos={handleRestoreDefaultPhotos}
            onUpdateLookbookSlot={handleUpdateLookbookSlot}
            onUploadLookbookPhoto={handleUploadLookbookPhoto}
          />
        </div>

        {/* TAB 5: RSVP Manager */}
        <div className={`admin-section ${activeTab === 'rsvp' ? 'active' : ''}`}>
          <RsvpTab
            rsvpList={rsvpList}
            rsvpFilter={rsvpFilter}
            setRsvpFilter={setRsvpFilter}
            totalAttendees={totalAttendees}
            onExportCsv={handleExportRsvpCsv}
            onDeleteRsvp={handleDeleteRsvp}
          />
        </div>

        {/* TAB 6: Detailed Ceremony Settings */}
        <div className={`admin-section ${activeTab === 'config' ? 'active' : ''}`}>
          <CeremonyTab
            config={config}
            setConfig={setConfig}
            activeWeddingSlug={activeWeddingSlug}
            onSave={handleSaveGeneralConfig}
          />
        </div>

        {/* Yêu cầu "Tạo thiệp nhanh" của cặp đôi */}
        <div className={`admin-section ${activeTab === 'requests' ? 'active' : ''}`}>
          {isAuthorizedAdmin && <RequestsTab onCount={setNewRequests} notify={showToast} />}
        </div>

        {/* TAB 7: Account & Social SSO Linking */}
        <div className={`admin-section ${activeTab === 'accounts' ? 'active' : ''}`}>
          <AccountsTab
            user={user}
            openProfileModal={openProfileModal}
            logout={logout}
            openSocialPicker={openSocialPicker}
            openAuthModal={openAuthModal}
          />
        </div>
      </div>

    </div>
  );
}
