import { PermissionGuard } from '@/components/common/permission-guard';
import EditUserPermissionsPage from './EditUserPermission';

export const metadata = {
  title: 'Edit User Permissions',
  description: 'Manage user permissions and their access rights.',
};

export default function Page() {
  return (
    <PermissionGuard permission="update-usermanagement-officeusers" redirectTo="/permission-error">
      <EditUserPermissionsPage />
    </PermissionGuard>
  );
}
