-- ============================================
-- POLÍTICAS RLS PARA ADMIN - GESTIÓN DE USUARIOS
-- Ejecutar en: Supabase Dashboard → SQL Editor
-- ============================================

-- 1. Permitir al admin VER todos los profiles
CREATE POLICY "Admin can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role_id = 1
    )
  );

-- 2. Permitir al admin INSERTAR profiles (crear usuarios)
CREATE POLICY "Admin can insert profiles"
  ON profiles FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role_id = 1
    )
  );

-- 3. Permitir al admin ACTUALIZAR cualquier profile
CREATE POLICY "Admin can update any profile"
  ON profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role_id = 1
    )
  );

-- 4. Permitir a todos los usuarios autenticados ver roles
CREATE POLICY "Authenticated can view roles"
  ON roles FOR SELECT
  USING (auth.role() = 'authenticated');

-- 5. Permitir a todos los usuarios autenticados ver dependencias
CREATE POLICY "Authenticated can view dependencies"
  ON dependencies FOR SELECT
  USING (auth.role() = 'authenticated');

-- 6. Permitir al admin ver auditoría
CREATE POLICY "Admin can view audit logs"
  ON audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role_id = 1
    )
  );

-- 7. Permitir al admin insertar en auditoría
CREATE POLICY "Admin can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role_id = 1
    )
  );

-- ============================================
-- POLÍTICAS RLS PARA APRENDICES - CITAS
-- ============================================

-- 8. Aprendices pueden ver sus propias citas
CREATE POLICY "Aprendices can view own appointments"
  ON appointments FOR SELECT
  USING (auth.uid() = user_id);

-- 9. Aprendices pueden crear sus propias citas
CREATE POLICY "Aprendices can insert own appointments"
  ON appointments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 10. Aprendices pueden actualizar sus propias citas (para cancelar)
CREATE POLICY "Aprendices can update own appointments"
  ON appointments FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================
-- POLÍTICAS RLS PARA PROFESIONALES - CITAS
-- ============================================

-- 11. Profesionales pueden ver citas de su dependencia
CREATE POLICY "Professionals can view dependency appointments"
  ON appointments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role_id IN (3, 4, 5)
      AND dependency_id = appointments.dependency_id
    )
  );

-- 12. Profesionales pueden actualizar citas de su dependencia
CREATE POLICY "Professionals can update dependency appointments"
  ON appointments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role_id IN (3, 4, 5)
      AND dependency_id = appointments.dependency_id
    )
  );

-- ============================================
-- POLÍTICAS RLS PARA COORDINACIÓN - CITAS
-- ============================================

-- 13. Coordinación puede ver todas las citas
CREATE POLICY "Coordination can view all appointments"
  ON appointments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role_id IN (1, 2)
    )
  );

-- 14. Coordinación puede actualizar todas las citas
CREATE POLICY "Coordination can update all appointments"
  ON appointments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role_id IN (1, 2)
    )
  );
