import { NavLink, Outlet } from 'react-router'

export default function Trainings() {
  return (
    <>
      <h1>Trainings</h1>
      <nav className="unternavigation" aria-label="Trainings">
        <NavLink to="/trainings/vorlagen">Vorlagen</NavLink>
        <NavLink to="/trainings/trainieren">Trainieren</NavLink>
        <NavLink to="/trainings/verlauf">Verlauf</NavLink>
      </nav>
      <Outlet />
    </>
  )
}
