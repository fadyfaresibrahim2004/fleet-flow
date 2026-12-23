
function Sidebar({ currentPage, setCurrentPage, user }) {
  const navigationItems = [
    {
      name: "Dashboard",
      page: "dashboard",
    },
    {
      name: "Tickets",
      page: "tickets",
    },
    {
      name: "Operations",
      page: "operations",
    },
    {
      name: "Vehicles",
      page: "vehicles",
    },
    {
      name: "Inventory",
      page: "inventory",
    },
    {
      name: "Drivers",
      page: "drivers",
    },
    {
      name: "Stakeholders",
      page: "stakeholders",
    },
  ];

  const accountType = user?.accountType ?? user?.AccountType;

  const canAccessAccounts =
    accountType === 1 ||
    accountType === 2 ||
    accountType === "Manager" ||
    accountType === "DeputyManager";

  if (canAccessAccounts) {
    navigationItems.push({
      name: "Accounts & Permissions",
      page: "accounts",
    });
  }

  return (
    <aside>
      <nav>
        {navigationItems.map((item) => (
          <a
            key={item.page}
            href="#"
            className={currentPage === item.page ? "active" : ""}
            onClick={(event) => {
              event.preventDefault();
              setCurrentPage(item.page);
            }}
          >
            {item.name}
          </a>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
