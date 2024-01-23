import SettingsIcon from '@mui/icons-material/Settings';
import EmailIcon from '@mui/icons-material/Email';
import { Fragment } from 'react';
import { SidebarItem } from './SidebarItem';

export function SecondarySidebarMenu(props) {
  return (
    <Fragment>
      <SidebarItem
        isOpen={props.isOpen}
        title="Import Data"
        icon={<SettingsIcon />}
        navigationUrl="/dashboard/importing"
      />
      <SidebarItem
        isOpen={props.isOpen}
        title="Mailing List"
        icon={<EmailIcon />}
        navigationUrl="/dashboard/mailing-list"
      />
    </Fragment>
  )
}