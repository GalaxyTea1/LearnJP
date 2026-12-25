import { useEffect, useState } from 'react';
import { Copy, LogIn, Plus, Trophy, Users } from 'lucide-react';
import { useAuth } from '../components/auth/AuthProvider';
import { ApiError, gamesApi, type StudyGroup, type WeeklyBoard as Board } from '../services/api';
import { navigateUrl } from '../services/navigation';
import { shareText } from './shared';

// This week's points (Monday to Sunday, Vietnam time) for everyone or for one study group. A group is a
// class or a few friends: someone creates it, shares the invite link, and members see their own board.
const anonymous = 'Học viên ẩn danh';
const errorText = (e: unknown) =>
  e instanceof ApiError && e.status === 409
    ? 'Bạn đã đạt giới hạn số nhóm (tạo tối đa 5, tham gia tối đa 10).'
    : e instanceof ApiError && e.status === 404
      ? 'Không tìm thấy nhóm với mã này.'
      : e instanceof ApiError && e.status === 400
        ? 'Mã nhóm gồm 6 ký tự, ví dụ K7M2QX.'
        : 'Không thực hiện được, thử lại sau.';

export function WeeklyBoard({ invite }: { invite: string | null }) {
  const { user, checking, openLogin } = useAuth();
  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [scope, setScope] = useState<string>('');
  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [name, setName] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [code, setCode] = useState(invite ?? '');
  const [message, setMessage] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (checking || !user) return;
    gamesApi.groups().then(
      r => setGroups(r.data),
      () => {},
    );
    gamesApi.name().then(
      r => setName(r.data.name),
      () => {},
    );
  }, [user?.id, checking, reload]);

  useEffect(() => {
    if (checking) return;
    let active = true;
    setLoading(true);
    setFailed(false);
    gamesApi.weekly(scope || undefined).then(
      r => {
        if (!active) return;
        setBoard(r.data);
        setLoading(false);
      },
      () => {
        if (!active) return;
        setFailed(true);
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [scope, user?.id, checking, reload]);

  const join = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setMessage('');
    try {
      const r = await gamesApi.join(code);
      setMessage(`Đã vào nhóm "${r.data.name}".`);
      setCode('');
      setScope(r.data.code);
      if (invite) navigateUrl('/tro-choi?choi=bang-xep-hang');
      setReload(n => n + 1);
    } catch (e) {
      setMessage(errorText(e));
    }
  };
  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    try {
      const r = await gamesApi.createGroup(groupName);
      setGroupName('');
      setMessage(`Đã tạo nhóm "${r.data.name}". Gửi link mời cho bạn bè nhé.`);
      setScope(r.data.code);
      setReload(n => n + 1);
    } catch (e) {
      setMessage(errorText(e));
    }
  };
  const leave = async (group: StudyGroup) => {
    if (!window.confirm(`Rời nhóm "${group.name}"?`)) return;
    try {
      await gamesApi.leave(group.code);
      setScope('');
      setReload(n => n + 1);
    } catch (e) {
      setMessage(errorText(e));
    }
  };
  const inviteGroup = async (group: StudyGroup) =>
    setMessage(
      (await shareText(
        `Vào nhóm "${group.name}" trên LearnJP để thi đua học tiếng Nhật mỗi tuần. Mã nhóm: ${group.code}`,
        `${window.location.origin}/tro-choi?nhom=${group.code}`,
      )) || '',
    );
  const saveName = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const r = await gamesApi.setName(nameDraft);
      setName(r.data.name);
      setEditingName(false);
      setReload(n => n + 1);
    } catch {
      setMessage('Tên cần từ 1 đến 24 ký tự.');
    }
  };

  const current = groups.find(g => g.code === scope);
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        Điểm tuần tính từ thứ Hai đến Chủ nhật. Mỗi ngày, lượt chơi tốt nhất của mỗi trò được cộng: Phú Sĩ tối đa 15,
        Thách đấu tối đa 10 điểm. Chơi đều mỗi ngày quan trọng hơn chơi nhiều lần.
      </p>

      {invite && user && (
        <div className="border border-accent bg-accent-soft rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <span className="flex-1 flex items-start gap-2">
            <Users size={18} className="text-accent shrink-0 mt-1" />
            <span>
              Bạn được mời vào nhóm học có mã <strong>{invite.toUpperCase()}</strong>.
            </span>
          </span>
          <button onClick={() => join()} className="btn-accent px-5">
            Tham gia nhóm
          </button>
        </div>
      )}
      {!user && !checking && (
        <div className="border border-border bg-card rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <span className="flex-1 text-sm">
            {invite
              ? 'Đăng nhập để tham gia nhóm học bạn được mời.'
              : 'Đăng nhập để điểm của bạn lên bảng, tạo nhóm cho lớp học hoặc nhóm bạn.'}
          </span>
          <button onClick={openLogin} className="btn-outline px-5">
            <LogIn size={16} /> Đăng nhập
          </button>
        </div>
      )}

      {user && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Bảng xếp hạng">
          {[{ code: '', name: 'Tất cả người học' }, ...groups].map(g => (
            <button
              key={g.code}
              role="tab"
              aria-selected={scope === g.code}
              onClick={() => setScope(g.code)}
              className={`px-4 min-h-10 rounded-full border text-sm font-semibold ${
                scope === g.code ? 'border-accent bg-accent text-accent-foreground' : 'border-border bg-card'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      )}

      <section className="border border-border bg-card rounded-lg overflow-hidden" aria-label="Bảng xếp hạng tuần">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3 border-b border-border">
          <h2 className="font-semibold flex items-start gap-2">
            <Trophy size={16} className="text-accent shrink-0 mt-1.5" />{' '}
            <span className="min-w-0 break-words">{current ? current.name : 'Tuần này'}</span>
          </h2>
          {board?.me && (
            <span className="text-sm text-muted-foreground">
              Hạng của bạn: <strong className="text-foreground">{board.me.rank}</strong> · {board.me.points} điểm
            </span>
          )}
        </div>
        {loading ? (
          <p className="px-4 py-6 text-muted-foreground" role="status">
            Đang tải…
          </p>
        ) : failed ? (
          <p className="px-4 py-6 text-muted-foreground">Không tải được bảng xếp hạng.</p>
        ) : !board?.entries.length ? (
          <p className="px-4 py-6 text-muted-foreground">
            Tuần này chưa có ai ghi điểm. Chơi một lượt để đứng đầu bảng!
          </p>
        ) : (
          <ol className="flex flex-col">
            {board.entries.map(e => (
              <li
                key={e.rank}
                className={`flex items-center gap-3 px-4 py-2.5 border-b border-border last:border-0 ${e.me ? 'bg-accent-soft' : ''}`}
              >
                <span className={`w-7 text-center font-bold ${e.rank <= 3 ? 'text-accent' : 'text-muted-foreground'}`}>
                  {e.rank}
                </span>
                <span className="flex-1 min-w-0 break-words">
                  {e.name ?? anonymous}
                  {e.me && <span className="text-sm text-muted-foreground"> (bạn)</span>}
                </span>
                <span className="text-sm text-muted-foreground hidden sm:inline">{e.days} ngày</span>
                <span className="font-semibold tabular-nums w-8 sm:w-14 text-right">{e.points}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {user && (
        <div className="flex flex-col gap-2 text-sm">
          {editingName ? (
            <form onSubmit={saveName} className="flex flex-wrap items-center gap-2">
              <label htmlFor="board-name" className="font-semibold">
                Tên trên bảng xếp hạng
              </label>
              <input
                id="board-name"
                value={nameDraft}
                onChange={e => setNameDraft(e.target.value.slice(0, 24))}
                maxLength={24}
                className="border border-border bg-card rounded-lg px-3 py-2 text-base"
              />
              <button type="submit" className="btn-accent px-4 min-h-10">
                Lưu
              </button>
            </form>
          ) : (
            <span>
              Tên của bạn trên bảng: <strong>{name ?? anonymous}</strong>{' '}
              <button
                onClick={() => {
                  setNameDraft(name ?? '');
                  setEditingName(true);
                }}
                className="text-accent underline"
              >
                Đổi tên
              </button>
            </span>
          )}
        </div>
      )}

      {user && (
        <section className="flex flex-col gap-4" aria-label="Nhóm học">
          <h2 className="text-lg font-semibold">Nhóm học</h2>
          <p className="text-sm text-muted-foreground">
            Tạo nhóm cho lớp học hoặc nhóm bạn, gửi link mời, và cả nhóm có bảng xếp hạng riêng mỗi tuần.
          </p>
          {groups.length > 0 && (
            <ul className="flex flex-col gap-2">
              {groups.map(g => (
                <li
                  key={g.code}
                  className="border border-border bg-card rounded-lg px-4 py-3 flex flex-wrap items-center gap-3"
                >
                  <span className="w-full sm:w-auto sm:flex-1 min-w-0 break-words">
                    <span className="font-semibold">{g.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {' '}
                      · {g.members} thành viên · mã {g.code}
                    </span>
                  </span>
                  <button onClick={() => inviteGroup(g)} className="btn-outline px-4 min-h-10 text-sm">
                    <Copy size={14} /> Mời bạn
                  </button>
                  <button
                    onClick={() => leave(g)}
                    className="min-h-10 px-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    Rời nhóm
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col md:flex-row gap-4">
            <form onSubmit={create} className="flex-1 flex flex-col gap-2">
              <label htmlFor="group-name" className="text-sm font-semibold">
                Tạo nhóm mới
              </label>
              <div className="flex gap-2">
                <input
                  id="group-name"
                  value={groupName}
                  onChange={e => setGroupName(e.target.value.slice(0, 40))}
                  placeholder="Ví dụ: Lớp N4 tối thứ Ba"
                  className="flex-1 min-w-0 border border-border bg-card rounded-lg px-3 py-2.5 text-base"
                />
                <button type="submit" disabled={!groupName.trim()} className="btn-accent px-4 disabled:opacity-50">
                  <Plus size={16} /> Tạo
                </button>
              </div>
            </form>
            <form onSubmit={join} className="flex-1 flex flex-col gap-2">
              <label htmlFor="group-code" className="text-sm font-semibold">
                Vào nhóm bằng mã
              </label>
              <div className="flex gap-2">
                <input
                  id="group-code"
                  value={code}
                  onChange={e => setCode(e.target.value.toUpperCase().slice(0, 6))}
                  placeholder="K7M2QX"
                  autoCapitalize="characters"
                  className="flex-1 min-w-0 border border-border bg-card rounded-lg px-3 py-2.5 text-base uppercase"
                />
                <button
                  type="submit"
                  disabled={code.trim().length !== 6}
                  className="btn-outline px-4 disabled:opacity-50"
                >
                  Tham gia
                </button>
              </div>
            </form>
          </div>
          {message && (
            <p className="text-sm" role="status">
              {message}
            </p>
          )}
        </section>
      )}
      {!user && message && <p className="text-sm">{message}</p>}
    </div>
  );
}
