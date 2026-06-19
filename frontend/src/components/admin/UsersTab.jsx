import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

function formatDate(d) {
  return new Date(d).toLocaleDateString('pl-PL');
}

export default function UsersTab({ userList, currentUserId, onAdd, onEdit, onDelete }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Zarządzanie użytkownikami</h2>
        <Button onClick={onAdd}>Dodaj użytkownika</Button>
      </div>
      {userList.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-16 text-center text-gray-400">Brak użytkowników.</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Użytkownik</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Kontakt</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Rola</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Status konta</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Dołączył</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {userList.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">{u.firstName} {u.lastName}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-500 text-xs">
                      {u.phoneNumber || '-'}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={u.role}>{u.role === 'admin' ? 'Administrator' : 'Użytkownik'}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={u.isVerified ? 'verified' : 'unverified'}>
                        {u.isVerified ? 'Zweryfikowany' : 'Niezweryfikowany'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-gray-400 text-xs whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <Button size="xs" variant="outline" onClick={() => onEdit(u)}>Edytuj</Button>
                        {u._id !== currentUserId && (
                          <Button size="xs" variant="danger" onClick={() => onDelete(u._id)}>Usuń</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
