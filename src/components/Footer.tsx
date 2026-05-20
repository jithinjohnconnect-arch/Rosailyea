const Footer = () => (
  <footer className="border-t py-8 mb-16 lg:mb-0">
    <div className="container px-6 text-center">
      <p className="brand-name text-lg text-foreground mb-1">ROSAILYEA</p>
      <p className="text-sm text-muted-foreground">
        © {new Date().getFullYear()} Rosailyea. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Footer;
