import { Card, CardContent, Checkbox, FormControlLabel, Grid, TextField, Typography } from "@mui/material"

export function AwardCard(props) {

    const moment = require('moment');

    const getEditProps = (edit) => {
        if (edit) {
            return {
                onChange: (e) => props.handleAwardChange(e),
                inputProps: {readOnly: false} 

            }
        } else {
            return { 
                inputProps: {readOnly: true} 
            }
        }
    }

    let dateGivenField = <TextField
        type="date"
        helperText="Date Given"
        name="givenDate"
        id={props.award.name}
        value={moment(props.award.givenDate).format('YYYY-MM-DD')}
        size="small"
        disabled={props.isArchived}
        {...getEditProps(props.edit)}
    />

    return (
          <Card variant="outlined">
            <CardContent>
              <Grid container direction="column" alignItems="center" spacing={1}>
                <Grid item>
                  <Typography gutterBottom variant="h6" component="div">
                    {props.award.name}
                  </Typography>
                </Grid>
                <Grid item>
                  <TextField
                    type="date"
                    helperText="Date Achieved"
                    name="achievedDate"
                    required
                    id={props.award.name}
                    value={moment(props.award.achievedDate).format('YYYY-MM-DD')}
                    size="small"
                    disabled={props.isArchived}
                    {...getEditProps(props.edit)}
                  />
                </Grid>
                <Grid item>{dateGivenField}</Grid>
              </Grid>
            </CardContent>
          </Card>
      );
      
      
}