import Title from '../../../components/Title.js';
import { Checkbox, FormControlLabel, Grid, Paper, TableContainer, Typography } from '@mui/material';
import { FormControl, MenuItem, Select } from '@mui/material'
import { Box } from '@mui/system';
import { useGetUpcomingVolunteerBirthdaysQuery } from '../../../lib/apiSlice.js';
import { UpcomingEmpty } from '../../../components/UpcomingEmpty.js';
import { LoadingTableSkeleton } from '../../../components/LoadingTableSkeleton.js';
import { UpcomingBirthdayTable } from './UpcomingBirthdayTable.js';
import { BasicError } from '../../../components/BasicError.js';

export function UpcomingBirthdayCard(props) {
  const {
    data: upcomingBirthdays,
    isLoading: fetchingUpcomingBirthdays,
    isSuccess: upcomingBirthdaysSuccess,
    isError: upcomingBirthdaysFailed,
    error: upcomingBirthdaysErrorData,
  } = useGetUpcomingVolunteerBirthdaysQuery({
    days: props.birthdayLength,
    showArchived: props.showArchived
  })

  const handleInput = (e) => {
    props.setBirthdayLength(e.target.value)
  }

  const handleShowArchived = (e) => {
    props.setShowArchived(e.target.checked)
  }

  if (props.birthdayLength) {
    return (
      <Paper sx={{p: 2, display: 'flex', flexDirection: 'column', gap: 2}}>
        <Title>Upcoming Birthdays</Title>
        <Box>
          <FormControl fullWidth>
            <Grid alignItems="center" container spacing={2}>
              <Grid container gap={2} item xs={12}>
                <Grid item xs={6}>
                  <Select
                    labelId="filter-label"
                    id="filter-select"
                    size="small"
                    fullWidth
                    value={props.birthdayLength}
                    onChange={(e) => handleInput(e)}
                  >
                    <MenuItem value={7}>Next 7 Days</MenuItem>
                    <MenuItem value={14}>Two Weeks</MenuItem>
                    <MenuItem value={31}>1 Month</MenuItem>
                    <MenuItem value={93}>3 Months</MenuItem>
                    <MenuItem value={186}>6 Months</MenuItem>
                    <MenuItem value={365}>12 Months</MenuItem>
                  </Select>
                </Grid>
                <Grid item xs={5}>
                  <FormControlLabel control={<Checkbox
                    id="showArchived"
                    name="showArchived"
                    size="small"
                    checked={props.showArchived}
                    onChange={(e) => handleShowArchived(e)}
                  />}
                    label="Show Archived"
                    labelPlacement='start'
                    style={{ marginLeft: 0 }}
                  />
                </Grid>
              </Grid>
            </Grid>
          </FormControl>
        </Box>
        {upcomingBirthdaysSuccess && <UpcomingBirthdaysDisplay
          upcomingBirthdays={upcomingBirthdays}
          fetchingUpcomingBirthdays={fetchingUpcomingBirthdays}
          upcomingBirthdaysFailed={upcomingBirthdaysFailed}
          upcomingBirthdaysErrorData={upcomingBirthdaysErrorData}
        />}
      </Paper>
    );
  } else {
    return <LoadingTableSkeleton />
  }
}

function UpcomingBirthdaysDisplay(props) {
  if (props.fetchingUpcomingBirthdays) return <LoadingTableSkeleton />
  if (props.upcomingBirthdaysFailed) return <BasicError error={props.upcomingBirthdaysErrorData} />

  if (props.upcomingBirthdays && props.upcomingBirthdays.length > 0) {
    return (
      <Box>
      <TableContainer sx={{maxHeight: 400, overflow: 'scroll'}}>
        <UpcomingBirthdayTable birthdays={props.upcomingBirthdays} />
      </TableContainer>
      {props.upcomingBirthdays.length > 14 && <Typography variant='caption'>Scroll For More Volunteer Birthdays</Typography>}
      </Box>
    )
  } else {
    return <UpcomingEmpty message="No Upcoming Birthdays" />
  }
}