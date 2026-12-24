export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Dashboard
        </h2>

        <p className="text-gray-500 mt-1">
          Here's what's happening with your expenses.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { title: "Total Balance", value: "₹0.00" },
          { title: "You Owe", value: "₹0.00" },
          { title: "You Are Owed", value: "₹0.00" },
          { title: "Total Groups", value: "0" },
        ].map((item) => (
          <div
            key={item.title}
            className="bg-white border border-gray-200 rounded-2xl p-6"
          >
            <p className="text-sm text-gray-500">
              {item.title}
            </p>

            <h3 className="text-2xl font-bold text-[#4E2A7A] mt-3">
              {item.value}
            </h3>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-8">
        <h3 className="text-lg font-semibold text-gray-800">
          Recent Activity
        </h3>

        <div className="py-12 text-center">
          <p className="text-gray-400">
            No transactions yet.
          </p>

          <p className="text-sm text-gray-400 mt-2">
            Your recent expenses will appear here.
          </p>
        </div>
      </div>
    </div>
  );
}