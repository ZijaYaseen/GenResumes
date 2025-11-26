
const Footer = () => {
  const links = ['Terms of Service', 'Privacy Policy', 'Security'];

  return (
    <footer className="border-gray-200 py-4 border">
      <div className="max-w-7xl mx-auto ">

        <div className="flex flex-col md:flex-row items-center gap-4">
          <ul className="flex flex-col md:flex-row md:space-x-6 space-y-3 md:space-y-0 text-center md:text-left">
            {links.map((item) => (
              <li key={item}>
                <a
                  href="#"
                  className="text-sm text-slate-500 hover:text-darkPurple transition-colors"
                  aria-label={item}
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>

          <p className="text-slate-500 text-sm md:ml-auto">© DigitalResume. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
