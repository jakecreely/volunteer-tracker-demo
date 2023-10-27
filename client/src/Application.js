import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useSearchParams } from "react-router-dom";
import Dashboard from './features/dashboard/components/Dashboard'
import { NotFoundPage } from './components/NotFoundPage';
import { Card, Grid, LinearProgress } from '@mui/material';
import LoginButton from './features/auth/components/LoginButton';
import { useAuth0 } from '@auth0/auth0-react';

export function Application() {

  const { getAccessTokenSilently } = useAuth0();
  const [birthdayLength, setBirthdayLength] = useState(31)
  const defaultFilterTime = 30
  const [filterTime, setFilterTime] = useState(defaultFilterTime)
  const { isAuthenticated, isLoading } = useAuth0();

  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    if (searchParams.get('daysAhead')) {
      setFilterTime(searchParams.get('daysAhead'))
    }
  }, [searchParams])

  // This is the function that is called when the user changes the number of days to show in the birthday list
  const handleBirthdaySubmit = (e) => {
    e.preventDefault()
  }

  const resetFilter = (e) => {
    setFilterTime(0)
  }

  useEffect(() => {
    const getAccessToken = async () => {
      const accessToken = await getAccessTokenSilently();
      window.localStorage.setItem('access_token', accessToken)
    }
    getAccessToken()
    // now every time your token changes you'll have axios aware of that and using that header field
  }, [getAccessTokenSilently]);

  if (isAuthenticated) {
    return (
      <Routes>
        <Route path="/" element={<Navigate to={'/dashboard/overview'} />} />
        <Route
          path="/dashboard/*"
          element={
            <Dashboard
              setFilterTime={(value) => setFilterTime(value)}
              filterTime={filterTime}
              //applyFilter={(e) => applyFilter(e)}
              setBirthdayLength={(length) => setBirthdayLength(length)}
              birthdayLength={birthdayLength}
              handleBirthdaySubmit={(e) => handleBirthdaySubmit(e)}
              resetFilter={(e) => resetFilter(e)}
            />}
        />
        <Route
          path="*"
          element={
            <NotFoundPage />}
        />
      </Routes>
    )
  } else if (isLoading) {
    return (
      <Grid container justifyContent={'center'} p={5} >
        <Card>
          <Grid xs={12} item p={2}>
            <img src="/MH-Text-Logo.png" alt="Matthew's House Logo" />
          </Grid>
          <Grid xs={12} item p={2}>
            <LinearProgress />
          </Grid>
        </Card>
      </Grid>
    )
  } else {
    return (
      <Grid container justifyContent={'center'} p={5}>
        <Card>
          <Grid item xs={12} p={2}>
            <img src="/MH-Text-Logo.png" alt="Matthew's House Logo" />
          </Grid>
          <Grid item textAlign={'center'} xs={12} p={2}>
            <LoginButton />
          </Grid>
        </Card>
      </Grid>
    )
  }
}