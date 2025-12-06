import Link from 'next/link';

const Sidebar = () => {
  return (
    <div className="w-64 h-screen bg-gray-800 text-white p-5">
      <h1 className="text-2xl font-bold mb-5">Akedo Shopper</h1>
      <nav>
        <ul>
          <li className="mb-2">
            <Link href="/dashboard" className="hover:text-gray-300">
              Dashboard
            </Link>
          </li>
          <li className="mb-2">
            <Link href="/inventory" className="hover:text-gray-300">
              Inventory
            </Link>
          </li>
          <li className="mb-2">
            <Link href="/cart" className="hover:text-gray-300">
              Shopping Cart
            </Link>
          </li>
          <li className="mb-2">
            <Link href="/settings" className="hover:text-gray-300">
              Settings
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
