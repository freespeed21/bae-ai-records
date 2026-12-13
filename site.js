// 문의 보내기
const form = document.getElementById('form');
const notice = document.getElementById('notice');
const button = form.querySelector('button');
const label = button.textContent;

function fail(message, field) {
  notice.textContent = message;
  notice.hidden = false;
  if (field) {
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  notice.hidden = true;
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));

  const audience = form.querySelector('[name=audience]:checked');
  const consent = document.getElementById('consent');
  if (!document.getElementById('name').value.trim()) return fail('이름을 적어 주세요.', document.getElementById('name'));
  if (!form.contact.value.trim()) return fail('연락받을 전화번호나 이메일을 적어 주세요.', form.contact);
  if (!audience) return fail('기업·기관, 개인, 모임·단체 중 하나를 골라 주세요.', form.querySelector('[name=audience]'));
  if (!consent.checked) return fail('개인정보 수집·이용에 동의해 주세요.', consent);

  button.disabled = true;
  button.textContent = '보내는 중';
  try {
    const res = await fetch('/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: document.getElementById('name').value,
        contact: form.contact.value,
        audience: audience.value,
        message: form.message.value,
        website: form.website.value,
        consent: consent.checked,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return fail(data.error || '저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    form.hidden = true;
    const done = document.getElementById('done');
    done.hidden = false;
    done.focus();
  } catch {
    fail('인터넷 연결을 확인하고 다시 눌러 주세요. 적은 내용은 그대로 있어요.');
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
});
