import DashboardIcon from '@mui/icons-material/Dashboard';
import SchoolIcon from '@mui/icons-material/School';
import PeopleIcon from '@mui/icons-material/People';
import WorkIcon from '@mui/icons-material/Work';
import AssignmentIcon from '@mui/icons-material/Assignment';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { Fragment } from 'react';
import { SidebarItem } from './SidebarItem';

export function SidebarMenu(props) {
  return (
    <Fragment>
      <SidebarItem
        isOpen={props.isOpen}
        title="Dashboard"
        icon={<DashboardIcon />}
        navigationUrl="/dashboard/overview"
      />
      <SidebarItem
        isOpen={props.isOpen}
        title="Training"
        icon={<SchoolIcon />}
        navigationUrl="/dashboard/training"
      />
      <SidebarItem
        isOpen={props.isOpen}
        title="Awards"
        icon={<EmojiEventsIcon />}
        navigationUrl="/dashboard/awards"
      />
      <SidebarItem
        isOpen={props.isOpen}
        title="Documents"
        icon={<AssignmentIcon />}
        navigationUrl="/dashboard/documents"
      />
      <SidebarItem
        isOpen={props.isOpen}
        title="Roles"
        icon={<WorkIcon />}
        navigationUrl="/dashboard/roles"
      />
      <SidebarItem
        isOpen={props.isOpen}
        title="Volunteers"
        icon={<PeopleIcon />}
        navigationUrl="/dashboard/volunteers"
      />
    </Fragment>
  )
}