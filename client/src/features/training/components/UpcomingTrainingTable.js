import { useNavigate } from 'react-router-dom';
import { Table, TableHead, TableRow, TableCell, TableBody, Button, TablePagination, Skeleton } from '@mui/material'
import { SortableCell } from '../../../components/SortableCell';
import { Fragment, useEffect, useState } from 'react';

export function UpcomingTrainingTable(props) {
    const navigate = useNavigate()
    const moment = require('moment');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    useEffect(() => {
        setPage(0)
    }, [props.filteredData])

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - props.filteredData.length) : 0;

    let emptyRowsFilled = []
    if (emptyRows > 0) {
        for (let i = 0; i < emptyRows; i++) {
            emptyRowsFilled.push(<TableRow style={{ border: 'none' }} />)
        }
    }

    if (props.loading) {
        return (
            <Skeleton variant='wave' />
        )
    }

    return (
        <Fragment>
            <Table size="small">
                <TableHead>
                    <TableRow>
                        <SortableCell {...props} id="volunteer.name" label="User" />
                        <SortableCell {...props} id="training.name" label="Training" />
                        <SortableCell {...props} id="training.completedOn" label="Completed On" />
                        <TableCell></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {props.filteredData && props.filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage,).map((elem, index) => (
                        <TableRow key={elem.volunteer._id + index}>
                            <TableCell width={'35%'} component="th" scope="row">
                                {elem.volunteer.name}
                            </TableCell>
                            <TableCell width={'25%'}>
                                {elem.training.name ? elem.training.name : "Need to Fetch"}
                            </TableCell>
                            <TableCell width={'25%'}>
                                {elem.training.completedOn ? moment(elem.training.completedOn).format("DD-MM-YYYY") : "Never Been Completed"}
                            </TableCell>
                            <TableCell width={'15%'}>
                                <Button variant="text" onClick={() => navigate('/dashboard/volunteers/' + elem.volunteer._id)}>
                                    Profile
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                    {emptyRows > 0 && (
                        <TableRow
                            style={{
                                height: 52 * emptyRows,
                            }}
                        >
                            <TableCell colSpan={6} />
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={props.filteredData.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
            />
        </Fragment>
    )
}